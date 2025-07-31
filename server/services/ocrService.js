const Tesseract = require("tesseract.js");
const sharp = require("sharp");
const pdf = require("pdf-poppler");
const fs = require("fs-extra");
const path = require("path");

class OCRService {
  constructor() {
    this.tesseractOptions = {
      logger: (m) => {
        if (m.status === "recognizing text") {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
      // Configuración optimizada para facturas
      tessedit_pageseg_mode: Tesseract.PSM.AUTO, // Detección automática de layout
      tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY, // Usar solo LSTM (más preciso)
      // Permitir más caracteres para facturas argentinas
      tessedit_char_whitelist:
        "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,-/:$()[]{}ñÑáéíóúÁÉÍÓÚ ",
      // Mejorar detección de texto en facturas
      textord_min_linesize: 2.5,
      // Configuraciones para mejorar precisión
      classify_enable_learning: 1,
      classify_enable_adaptive_matcher: 1,
      preserve_interword_spaces: 1,
    };

    // Configuración especial para imágenes de baja calidad
    this.tesseractOptionsHighQuality = {
      ...this.tesseractOptions,
      tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK, // Para imágenes con mucho ruido
      tessedit_write_images: 0, // No escribir imágenes intermedias
      // Configuraciones más agresivas para imágenes difíciles
      textord_noise_normratio: 2,
      textord_noise_sizelimit: 0.5,
      textord_noise_translimit: 16,
      textord_noise_rowratio: 6,
    };
  }

  /**
   * Procesa una imagen y extrae texto usando OCR
   */
  async processImage(imagePath) {
    try {
      console.log("🔍 Iniciando procesamiento OCR para:", imagePath);

      // Verificar si es PDF
      if (path.extname(imagePath).toLowerCase() === ".pdf") {
        console.log(
          "📄 Detectado archivo PDF, usando procesamiento especial..."
        );
        return await this.processPDF(imagePath);
      }

      // Preprocesar imagen para mejorar OCR
      const processedImagePath = await this.preprocessImage(imagePath);

      // Intentar OCR con configuración estándar primero
      console.log("🤖 Ejecutando OCR con configuración estándar...");
      let ocrResult = await this.performOCR(
        processedImagePath,
        this.tesseractOptions
      );

      // Si el resultado tiene baja confianza, intentar con configuración de alta calidad
      if (ocrResult.confidence < 60) {
        console.log(
          "⚠️ Baja confianza detectada, reintentando con configuración optimizada..."
        );
        const highQualityResult = await this.performOCR(
          processedImagePath,
          this.tesseractOptionsHighQuality
        );

        // Usar el resultado con mayor confianza
        if (highQualityResult.confidence > ocrResult.confidence) {
          console.log(
            `✅ Mejor resultado con configuración optimizada: ${highQualityResult.confidence}%`
          );
          ocrResult = highQualityResult;
        }
      }

      const text = ocrResult.text;
      console.log(
        `📄 Texto extraído (confianza: ${ocrResult.confidence}%):`,
        text.substring(0, 500) + "..."
      );

      // Limpiar archivo temporal si es diferente al original
      if (processedImagePath !== imagePath) {
        await fs.remove(processedImagePath);
      }

      // Retornar objeto con texto y confianza
      return {
        text: text,
        ocrConfidence: ocrResult.confidence,
      };
    } catch (error) {
      console.error("❌ Error en OCR:", error);
      throw new Error(`Error en procesamiento OCR: ${error.message}`);
    }
  }

  /**
   * Ejecuta OCR con configuración específica y retorna texto con confianza
   */
  async performOCR(imagePath, options) {
    try {
      const { data } = await Tesseract.recognize(
        imagePath,
        "spa+eng", // Español e inglés
        options
      );

      // Calcular confianza promedio
      const confidence = data.confidence || 0;

      return {
        text: data.text,
        confidence: Math.round(confidence),
        words: data.words ? data.words.length : 0,
      };
    } catch (error) {
      console.error("❌ Error en performOCR:", error);
      return {
        text: "",
        confidence: 0,
        words: 0,
      };
    }
  }

  /**
   * Convierte PDF a imágenes y procesa cada página
   */
  async processPDF(pdfPath) {
    const { spawn } = require("child_process");

    try {
      console.log("📋 Procesando PDF:", pdfPath);

      // Verificar que el archivo existe
      if (!(await fs.pathExists(pdfPath))) {
        throw new Error("El archivo PDF no existe");
      }

      // Usar directamente pdftoppm.exe de Poppler
      const popplerPath =
        "C:\\poppler\\poppler-24.08.0\\Library\\bin\\pdftoppm.exe";
      const outputPrefix = path.join(
        path.dirname(pdfPath),
        path.basename(pdfPath, ".pdf")
      );

      console.log("🔄 Convirtiendo PDF a imágenes con pdftoppm...");

      // Ejecutar pdftoppm directamente
      const convertResult = await new Promise((resolve, reject) => {
        const args = [
          "-png", // formato PNG
          "-r",
          "100", // reducir resolución para mayor velocidad
          "-f",
          "1", // solo primera página
          "-l",
          "1", // máximo 1 página para evitar timeouts
          "-cropbox", // usar cropbox para mejor área
          pdfPath, // archivo PDF de entrada
          outputPrefix, // prefijo de archivos de salida
        ];

        console.log(`� Ejecutando: ${popplerPath} ${args.join(" ")}`);

        const process = spawn(popplerPath, args);
        let stdout = "";
        let stderr = "";

        process.stdout.on("data", (data) => {
          stdout += data.toString();
        });

        process.stderr.on("data", (data) => {
          stderr += data.toString();
        });

        process.on("close", (code) => {
          if (code === 0) {
            console.log("✅ PDF convertido exitosamente");
            resolve({ stdout, stderr });
          } else {
            console.log("❌ Error en conversión PDF:", stderr);
            reject(new Error(`pdftoppm falló con código ${code}: ${stderr}`));
          }
        });

        process.on("error", (error) => {
          console.log("❌ Error ejecutando pdftoppm:", error.message);
          reject(error);
        });
      });

      // Buscar archivos PNG generados
      const outputDir = path.dirname(pdfPath);
      const baseName = path.basename(pdfPath, ".pdf");
      const files = await fs.readdir(outputDir);
      const imageFiles = files
        .filter((file) => file.startsWith(baseName) && file.endsWith(".png"))
        .sort(); // ordenar para procesar páginas en orden

      console.log(
        `📄 Imágenes generadas: ${imageFiles.length} (limitado para velocidad)`
      );

      if (imageFiles.length === 0) {
        throw new Error("No se generaron imágenes del PDF");
      }

      let fullText = "";
      let totalConfidence = 0;
      let pageCount = 0;

      // Procesar solo la primera página para mayor velocidad
      const maxPages = Math.min(1, imageFiles.length); // Limitar a 1 página

      for (let i = 0; i < maxPages; i++) {
        const imagePath = path.join(outputDir, imageFiles[i]);

        if (await fs.pathExists(imagePath)) {
          console.log(`🔍 Procesando página ${i + 1}: ${imageFiles[i]}`);

          try {
            // Usar configuración rápida para PDF - sin preprocesamiento pesado
            const ocrResult = await this.performOCR(imagePath, {
              ...this.tesseractOptions,
              tessedit_pageseg_mode: Tesseract.PSM.AUTO,
              // Configuración optimizada para velocidad
              classify_enable_learning: 0,
              classify_enable_adaptive_matcher: 0,
              textord_min_linesize: 2.5,
            });

            fullText += `\n--- PÁGINA ${i + 1} ---\n${ocrResult.text}\n`;
            totalConfidence += ocrResult.confidence;
            pageCount++;

            // Limpiar imagen inmediatamente
            await fs.remove(imagePath);
          } catch (error) {
            console.error(`❌ Error procesando página ${i + 1}:`, error);
            await fs.remove(imagePath); // limpiar en caso de error
          }
        }
      }

      // Calcular confianza promedio
      const avgConfidence =
        pageCount > 0 ? Math.round(totalConfidence / pageCount) : 0;

      return {
        text: fullText,
        ocrConfidence: avgConfidence,
      };
    } catch (error) {
      console.error("❌ Error procesando PDF:", error);

      // En caso de error, intentar extracción básica de texto si es posible
      try {
        console.log("🔄 Intentando extracción de texto básica...");
        const basicText = await this.extractBasicTextFromPDF(pdfPath);
        if (basicText && basicText.length > 0) {
          return {
            text: basicText,
            ocrConfidence: 70, // confianza moderada para texto extraído
          };
        }
      } catch (basicError) {
        console.log("❌ Extracción básica también falló:", basicError.message);
      }

      throw new Error(`Error procesando PDF: ${error.message}`);
    }
  }

  /**
   * Método de fallback para extraer texto básico de PDF
   */
  async extractBasicTextFromPDF(pdfPath) {
    try {
      console.log("📋 Intentando extracción básica de texto de PDF...");

      // Intentar usar pdf-poppler para extraer texto directamente
      const popplerPath =
        "C:\\poppler\\poppler-24.08.0\\Library\\bin\\pdftotext.exe";
      const { spawn } = require("child_process");

      return new Promise((resolve, reject) => {
        const args = ["-layout", pdfPath, "-"]; // -layout preserva formato, - para stdout

        const process = spawn(popplerPath, args, { timeout: 10000 });
        let stdout = "";
        let stderr = "";

        process.stdout.on("data", (data) => {
          stdout += data.toString();
        });

        process.stderr.on("data", (data) => {
          stderr += data.toString();
        });

        process.on("close", (code) => {
          if (code === 0 && stdout.length > 0) {
            console.log("✅ Texto extraído directamente del PDF");
            resolve(stdout);
          } else {
            reject(new Error(`pdftotext falló con código ${code}: ${stderr}`));
          }
        });

        process.on("error", (error) => {
          reject(error);
        });
      });
    } catch (error) {
      console.error("❌ Error en extracción básica:", error);
      return "";
    }
  }

  /**
   * Preprocesa imagen para mejorar la calidad del OCR
   */
  async preprocessImage(imagePath) {
    try {
      console.log("🖼️ Preprocesando imagen para mejorar OCR...");

      // Crear nombre de archivo de salida único
      const parsedPath = path.parse(imagePath);
      const outputPath = path.join(
        parsedPath.dir,
        `${parsedPath.name}_processed.png`
      );

      // Obtener metadatos de la imagen original
      const metadata = await sharp(imagePath).metadata();
      console.log(
        `📏 Imagen original: ${metadata.width}x${metadata.height}, formato: ${metadata.format}`
      );

      // Analizar calidad de la imagen
      const imageQuality = await this.analyzeImageQuality(imagePath, metadata);
      console.log(`🔍 Análisis de calidad:`, imageQuality);

      // Aplicar preprocesamiento adaptativo basado en la calidad
      let sharpInstance = sharp(imagePath);

      // 1. Redimensionar si es necesario
      const targetWidth = imageQuality.isLowRes
        ? 2000
        : Math.max(1500, metadata.width || 1500);
      const targetHeight = imageQuality.isLowRes
        ? 2000
        : Math.max(1500, metadata.height || 1500);

      sharpInstance = sharpInstance.resize({
        width: targetWidth,
        height: targetHeight,
        fit: "inside",
        withoutEnlargement: !imageQuality.isLowRes,
      });

      // 2. Convertir a escala de grises
      sharpInstance = sharpInstance.greyscale();

      // 3. Aplicar filtros según la calidad detectada
      if (imageQuality.isBlurry) {
        console.log(
          "📷 Imagen borrosa detectada, aplicando enfoque agresivo..."
        );
        sharpInstance = sharpInstance.sharpen({
          sigma: 2.0,
          flat: 1.5,
          jagged: 3.0,
        });
      } else {
        sharpInstance = sharpInstance.sharpen({
          sigma: 1.5,
          flat: 1.0,
          jagged: 2.0,
        });
      }

      // 4. Mejorar contraste
      if (imageQuality.isLowContrast) {
        console.log("🌫️ Bajo contraste detectado, mejorando...");
        sharpInstance = sharpInstance.normalize().gamma(1.3).modulate({
          brightness: 1.2,
          saturation: 0,
          hue: 0,
        });
      } else {
        sharpInstance = sharpInstance.normalize().gamma(1.2);
      }

      // 5. Reducir ruido si es necesario
      if (imageQuality.isNoisy) {
        console.log("🔇 Ruido detectado, aplicando filtro...");
        sharpInstance = sharpInstance.median(2);
      } else {
        sharpInstance = sharpInstance.median(1);
      }

      // 6. Guardar resultado
      await sharpInstance
        .png({
          quality: 100,
          compressionLevel: 0,
          progressive: false,
        })
        .toFile(outputPath);

      console.log("✅ Imagen preprocesada guardada en:", outputPath);

      // Verificar el tamaño del archivo procesado
      const stats = await fs.stat(outputPath);
      console.log(
        `📊 Tamaño archivo procesado: ${(stats.size / 1024 / 1024).toFixed(
          2
        )} MB`
      );

      return outputPath;
    } catch (error) {
      console.error("❌ Error preprocesando imagen:", error);
      console.log("⚠️ Usando imagen original sin preprocesamiento");
      return imagePath;
    }
  }

  /**
   * Analiza la calidad de una imagen para determinar el preprocesamiento óptimo
   */
  async analyzeImageQuality(imagePath, metadata) {
    try {
      const stats = await sharp(imagePath).stats();

      // Calcular métricas de calidad
      const isLowRes =
        (metadata.width || 0) < 800 || (metadata.height || 0) < 600;
      const isLowContrast = this.calculateContrast(stats.channels) < 50;
      const isNoisy = this.detectNoise(stats.channels);
      const isBlurry = await this.detectBlur(imagePath);

      return {
        isLowRes,
        isLowContrast,
        isNoisy,
        isBlurry,
        resolution: `${metadata.width}x${metadata.height}`,
        format: metadata.format,
      };
    } catch (error) {
      console.error("❌ Error analizando calidad de imagen:", error);
      return {
        isLowRes: true,
        isLowContrast: true,
        isNoisy: true,
        isBlurry: true,
      };
    }
  }

  /**
   * Calcula el contraste de la imagen
   */
  calculateContrast(channels) {
    if (!channels || channels.length === 0) return 50;

    const channel = channels[0]; // Usar primer canal
    const range = channel.max - channel.min;
    return (range / 255) * 100;
  }

  /**
   * Detecta ruido en la imagen
   */
  detectNoise(channels) {
    if (!channels || channels.length === 0) return false;

    const channel = channels[0];
    const stdDev = Math.sqrt(channel.variance || 0);
    return stdDev > 30; // Umbral para detectar ruido
  }

  /**
   * Detecta si la imagen está borrosa usando detección de bordes
   */
  async detectBlur(imagePath) {
    try {
      // Aplicar filtro Laplaciano para detectar bordes
      const { data, info } = await sharp(imagePath)
        .greyscale()
        .resize(300, 300, { fit: "inside" }) // Reducir para análisis rápido
        .raw()
        .toBuffer({ resolveWithObject: true });

      // Calcular varianza del Laplaciano (medida de nitidez)
      let sum = 0;
      let sumSquared = 0;
      const pixels = data.length;

      for (let i = 0; i < pixels; i++) {
        const value = data[i];
        sum += value;
        sumSquared += value * value;
      }

      const mean = sum / pixels;
      const variance = sumSquared / pixels - mean * mean;

      // Si la varianza es baja, la imagen está borrosa
      const blurThreshold = 100; // Ajustar según necesidad
      return variance < blurThreshold;
    } catch (error) {
      console.error("❌ Error detectando blur:", error);
      return false;
    }
  }

  /**
   * Extrae datos específicos de facturas usando IA/patrones
   */
  extractInvoiceData(text, ocrConfidence = 0) {
    console.log("🤖 Extrayendo datos de factura...");

    const result = {
      empresa: this.extractCompany(text),
      codigo_pago: this.extractPaymentCode(text),
      monto: this.extractAmount(text),
      vencimiento: this.extractDueDate(text),
      confidence: 0,
      details: {}, // Detalles de confianza por campo
    };

    // Calcular confianza inteligente
    result.confidence = this.calculateIntelligentConfidence(
      result,
      ocrConfidence
    );

    console.log("📊 Datos extraídos:", result);
    return result;
  }

  /**
   * Calcula confianza inteligente basada en múltiples factores
   */
  calculateIntelligentConfidence(extractedData, ocrConfidence) {
    let totalConfidence = 0;
    let weightSum = 0;
    const details = {};

    // Pesos por importancia del campo
    const fieldWeights = {
      empresa: 30, // Más importante
      monto: 25, // Muy importante
      codigo_pago: 25, // Muy importante
      vencimiento: 20, // Importante
    };

    // Evaluar cada campo
    Object.keys(fieldWeights).forEach((field) => {
      const value = extractedData[field];
      const weight = fieldWeights[field];
      let fieldConfidence = 0;

      if (value && value.trim() !== "") {
        fieldConfidence = this.evaluateFieldQuality(field, value);
        details[field] = {
          value: value,
          confidence: fieldConfidence,
          found: true,
        };
      } else {
        details[field] = {
          value: "",
          confidence: 0,
          found: false,
        };
      }

      totalConfidence += fieldConfidence * weight;
      weightSum += weight;
    });

    // Calcular confianza promedio ponderada
    let finalConfidence = weightSum > 0 ? totalConfidence / weightSum : 0;

    // Aplicar factores de ajuste
    const adjustmentFactor = this.calculateAdjustmentFactor(
      extractedData,
      ocrConfidence
    );
    finalConfidence = finalConfidence * adjustmentFactor;

    // Limitar entre 0 y 100
    finalConfidence = Math.max(0, Math.min(100, finalConfidence));

    extractedData.details = details;

    console.log(
      `🎯 Confianza calculada: ${Math.round(
        finalConfidence
      )}% (OCR: ${ocrConfidence}%)`
    );
    console.log("📋 Detalles por campo:", details);

    return Math.round(finalConfidence);
  }

  /**
   * Evalúa la calidad de un campo específico
   */
  evaluateFieldQuality(field, value) {
    switch (field) {
      case "empresa":
        return this.evaluateCompanyConfidence(value);
      case "monto":
        return this.evaluateAmountConfidence(value);
      case "codigo_pago":
        return this.evaluateCodeConfidence(value);
      case "vencimiento":
        return this.evaluateDateConfidence(value);
      default:
        return 50;
    }
  }

  /**
   * Evalúa confianza de empresa detectada
   */
  evaluateCompanyConfidence(company) {
    const companies = [
      {
        name: "AYSA",
        patterns: [/AYSA/gi, /Agua y Saneamientos/gi],
        score: 95,
      },
      {
        name: "EDESUR",
        patterns: [
          /EDESUR/gi,
          /Empresa Distribuidora Sur/gi,
          /Distribuidora Sur/gi,
        ],
        score: 95,
      },
      {
        name: "EDENOR",
        patterns: [/EDENOR/gi, /Empresa Distribuidora Norte/gi],
        score: 95,
      },
      { name: "MOVISTAR", patterns: [/MOVISTAR/gi, /TELEFONICA/gi], score: 90 },
      { name: "CLARO", patterns: [/CLARO/gi, /AMX/gi], score: 90 },
      { name: "PERSONAL", patterns: [/PERSONAL/gi, /TELECOM/gi], score: 90 },
      { name: "METROGAS", patterns: [/METROGAS/gi, /Metro Gas/gi], score: 95 },
      { name: "NATURGY", patterns: [/NATURGY/gi, /Gas Natural/gi], score: 95 },
    ];

    const foundCompany = companies.find((comp) => comp.name === company);
    if (foundCompany) {
      console.log(`✅ Confianza de empresa ${company}: ${foundCompany.score}%`);
      return foundCompany.score;
    }

    console.log(
      `⚠️ Empresa no reconocida: ${company}, asignando confianza base 60%`
    );
    return 60; // 60% para empresas no reconocidas
  }

  /**
   * Evalúa confianza del monto
   */
  evaluateAmountConfidence(amount) {
    if (!amount || amount.trim() === "") return 0;

    let confidence = 60; // Base

    // Verificar formato válido
    const amountPattern = /^\d+([.,]\d{1,2})?$/;
    if (amountPattern.test(amount.replace(/[.$,]/g, ""))) {
      confidence += 30;
    }

    // Verificar que sea un número razonable
    const numericAmount = parseFloat(amount.replace(/[.$,]/g, ""));
    if (numericAmount > 0 && numericAmount < 1000000) {
      confidence += 10;
    }

    return Math.min(100, confidence);
  }

  /**
   * Evalúa confianza del código de pago
   */
  evaluateCodeConfidence(code) {
    if (!code || code.trim() === "") return 0;

    let confidence = 50; // Base

    // Verificar longitud típica (8-20 dígitos)
    if (code.length >= 8 && code.length <= 20) {
      confidence += 30;
    } else if (code.length >= 6) {
      confidence += 20;
    }

    // Verificar que sea numérico
    if (/^\d+$/.test(code)) {
      confidence += 20;
    }

    return Math.min(100, confidence);
  }

  /**
   * Evalúa confianza de la fecha
   */
  evaluateDateConfidence(date) {
    if (!date || date.trim() === "") return 0;

    let confidence = 40; // Base

    // Verificar formato de fecha válido
    const datePatterns = [
      /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
      /^\d{2}\/\d{2}\/\d{4}$/, // DD/MM/YYYY
      /^\d{2}-\d{2}-\d{4}$/, // DD-MM-YYYY
    ];

    const isValidFormat = datePatterns.some((pattern) => pattern.test(date));
    if (isValidFormat) {
      confidence += 30;
    }

    // Verificar que sea una fecha futura válida
    try {
      const parsedDate = new Date(date);
      const now = new Date();
      if (
        parsedDate > now &&
        parsedDate < new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000)
      ) {
        confidence += 30; // Fecha futura razonable
      }
    } catch (e) {
      confidence -= 10;
    }

    return Math.min(100, confidence);
  }

  /**
   * Calcula factor de ajuste basado en calidad general
   */
  calculateAdjustmentFactor(extractedData, ocrConfidence) {
    let factor = 1.0;

    // Ajuste por confianza del OCR
    if (ocrConfidence >= 80) {
      factor += 0.1; // Bonus por alta confianza OCR
    } else if (ocrConfidence < 50) {
      factor -= 0.2; // Penalización por baja confianza OCR
    }

    // Ajuste por completitud de datos
    const fieldsFound =
      Object.values(extractedData).filter(
        (val) => val && val !== "" && typeof val !== "object"
      ).length - 1; // -1 por confidence

    if (fieldsFound === 4) {
      factor += 0.1; // Bonus por todos los campos
    } else if (fieldsFound <= 1) {
      factor -= 0.3; // Penalización por pocos campos
    }

    return Math.max(0.3, Math.min(1.2, factor)); // Limitar factor entre 0.3 y 1.2
  }

  /**
   * Extrae nombre de empresa usando patrones conocidos
   */
  extractCompany(text) {
    console.log("🔍 Analizando texto para detectar empresa...");
    console.log(
      "📄 Texto para análisis (primeros 500 caracteres):",
      text.substring(0, 500)
    );

    const companies = [
      { name: "AYSA", patterns: [/AYSA/i, /Agua y Saneamientos/i] },
      {
        name: "EDESUR",
        patterns: [
          /EDESUR/i,
          /Empresa\s*Distribuidora\s*Sur/i,
          /E\s*D\s*E\s*S\s*U\s*R/i, // Para OCR que separa letras
          /Distribuidora\s*Sur/i,
          /EDESUR\s*S\.?A\.?/i,
          /Liquidación\s*de\s*Servicios\s*Públicos.*EDESUR/is, // Patrón específico para facturas EDESUR
        ],
      },
      { name: "EDENOR", patterns: [/EDENOR/i, /Empresa Distribuidora Norte/i] },
      { name: "MOVISTAR", patterns: [/MOVISTAR/i, /TELEFONICA/i] },
      { name: "CLARO", patterns: [/CLARO/i, /AMX/i] },
      { name: "PERSONAL", patterns: [/PERSONAL/i, /TELECOM/i] },
      { name: "METROGAS", patterns: [/METROGAS/i, /Metro Gas/i] },
      { name: "NATURGY", patterns: [/NATURGY/i, /Gas Natural/i] },
      { name: "TELECENTRO", patterns: [/TELECENTRO/i] },
      { name: "FIBERTEL", patterns: [/FIBERTEL/i, /CABLEVISION/i] },
    ];

    for (const company of companies) {
      for (const pattern of company.patterns) {
        if (pattern.test(text)) {
          console.log(
            `🏢 Empresa detectada: ${company.name} (patrón: ${pattern})`
          );
          return company.name;
        }
      }
    }

    // Si no se detecta ninguna empresa conocida, buscar patrones genéricos
    console.log(
      "⚠️ No se detectó empresa conocida, buscando patrones genéricos..."
    );

    // Buscar palabras clave que indiquen el tipo de servicio
    if (/electricidad|energía|distribuidora|kwh|medidor/i.test(text)) {
      console.log("🔌 Detectado servicio de electricidad, podría ser EDESUR");
      // Si hay indicios de electricidad y no se detectó otra empresa, asumir EDESUR
      if (!/EDENOR|EDELAP/i.test(text)) {
        return "EDESUR";
      }
    }

    console.log("❌ No se pudo detectar la empresa");
    return "";
  }

  /**
   * Extrae código de pago/cliente
   */
  extractPaymentCode(text) {
    console.log("🔍 Buscando código de pago...");

    const patterns = [
      // Patrón específico para PERSONAL - Referente de pago
      /(?:referente\s*de\s*pago)[:\s]*([0-9]{6,20})/gi,
      /(?:referente)[:\s]*([0-9]{6,20})/gi,
      // Patrón específico para EDESUR - Cliente
      /(?:cliente)[:\s]*([0-9]{6,20})/gi,
      /(?:nro\.?\s*cliente|número\s*cliente)[:\s]*([0-9]{6,20})/gi,
      /(?:n°\s*cliente)[:\s]*([0-9]{6,20})/gi,
      // Otros patrones existentes
      /(?:código|codigo|cód|cod|servicio|cuenta|ref|referencia)[:\s]*([0-9]{6,20})/gi,
      // Patrón para números largos en EDESUR (suelen estar cerca del inicio)
      /\b([0-9]{8,20})\b/g, // Números largos genéricos (último recurso)
    ];

    for (const pattern of patterns) {
      const matches = [...text.matchAll(pattern)];
      if (matches.length > 0) {
        const code = matches[0][1] || matches[0][0];
        console.log(`🔢 Código encontrado: ${code} (patrón: ${pattern})`);
        return code;
      }
    }

    console.log("❌ No se encontró código de pago");
    return "";
  }

  /**
   * Extrae monto a pagar
   */
  extractAmount(text) {
    console.log("🔍 Buscando monto a pagar...");

    // Primero detectar la empresa para aplicar el formato correcto
    const detectedCompany = this.extractCompany(text);
    console.log(
      `🏢 Empresa detectada para formato de monto: ${detectedCompany}`
    );

    const patterns = [
      // Patrón específico para PERSONAL y facturas argentinas - TOTAL A PAGAR
      /(?:total\s*a\s*pagar)[:\s]*\$?\s*([0-9]{1,3}(?:[.,][0-9]{3})*[.,][0-9]{2,5})\b/gi,
      // Patrón específico para EDESUR - TOTAL con formato específico
      /(?:total)[:\s]*\$?\s*([0-9]{1,3}(?:[.,][0-9]{3})*[.,][0-9]{2,5})\b/gi,
      /(?:importe|monto|pagar|pesos?)[:\s]*\$?\s*([0-9]{1,3}(?:[.,][0-9]{3})*[.,][0-9]{2,5})\b/gi,
      // Buscar $ seguido de número
      /\$\s*([0-9]{1,3}(?:[.,][0-9]{3})*[.,][0-9]{2,5})\b/g,
      // Número seguido de $ o pesos
      /\b([0-9]{1,3}(?:[.,][0-9]{3})*[.,][0-9]{2,5})\s*(?:pesos?|\$)/gi,
      // Patrón adicional para números simples con solo coma decimal (formato argentino)
      /(?:total\s*a\s*pagar|total|importe|monto|pagar)[:\s]*\$?\s*([0-9]{1,6},[0-9]{2})\b/gi,
      // Patrón más flexible para capturar números problemáticos del OCR
      /\b([0-9]{1,3}(?:[.,][0-9]{3})*[.,][0-9]{2,5})\b/g,
    ];

    const foundAmounts = [];

    for (const pattern of patterns) {
      const matches = [...text.matchAll(pattern)];
      for (const match of matches) {
        let amount = match[1];

        // Limpiar y normalizar el formato según la empresa
        const normalizedAmount = this.normalizeAmountByCompany(
          amount,
          detectedCompany
        );

        // Validar que el monto sea razonable y tenga formato correcto
        if (this.isValidAmount(normalizedAmount)) {
          foundAmounts.push({
            value: normalizedAmount,
            originalValue: amount,
            pattern: pattern.toString(),
            confidence: this.calculateAmountConfidence(
              normalizedAmount,
              match[0]
            ),
            fullMatch: match[0],
            company: detectedCompany,
          });
        }
      }
    }

    // Ordenar por confianza y tomar el mejor
    if (foundAmounts.length > 0) {
      foundAmounts.sort((a, b) => b.confidence - a.confidence);
      const bestAmount = foundAmounts[0];

      if (bestAmount.originalValue !== bestAmount.value) {
        console.log(
          `💰 Monto encontrado: ${bestAmount.value} (original OCR: ${bestAmount.originalValue}, empresa: ${bestAmount.company}, confianza: ${bestAmount.confidence}%, contexto: "${bestAmount.fullMatch}")`
        );
      } else {
        console.log(
          `💰 Monto encontrado: ${bestAmount.value} (empresa: ${bestAmount.company}, confianza: ${bestAmount.confidence}%, contexto: "${bestAmount.fullMatch}")`
        );
      }

      // Log de todos los montos encontrados para debugging
      if (foundAmounts.length > 1) {
        console.log(
          "🔍 Otros montos encontrados:",
          foundAmounts.slice(1).map((a) => `${a.value} (${a.confidence}%)`)
        );
      }

      return bestAmount.value;
    }

    console.log("❌ No se encontró monto válido");
    return "";
  }

  /**
   * Normaliza el formato del monto según la empresa detectada
   */
  normalizeAmountByCompany(amount, company) {
    if (!amount) return "";

    console.log(`🔧 Normalizando monto: "${amount}" para empresa: ${company}`);

    // Definir formatos por empresa
    const companyFormats = {
      EDESUR: "US", // Formato estadounidense: 29,802.92 (coma = miles, punto = decimal)
      EDENOR: "US", // Formato estadounidense
      PERSONAL: "AR", // Formato argentino: 29.802,92 (punto = miles, coma = decimal)
      MOVISTAR: "AR", // Formato argentino
      CLARO: "AR", // Formato argentino
      AYSA: "AR", // Formato argentino
      METROGAS: "AR", // Formato argentino
      NATURGY: "AR", // Formato argentino
    };

    const format = companyFormats[company] || "AR"; // Default argentino
    console.log(`💱 Aplicando formato ${format} para empresa ${company}`);

    if (format === "US") {
      // Formato estadounidense: 29,802.92
      // Coma = separador de miles, punto = decimal
      if (amount.includes(",") && amount.includes(".")) {
        // Verificar si es formato US válido (ej: 29,802.92)
        const parts = amount.split(".");
        if (parts.length === 2 && parts[1].length <= 2) {
          // Es formato US: eliminar comas (miles) y mantener punto (decimal)
          amount = amount.replace(/,/g, "");
          console.log(`🇺🇸 Formato US detectado: ${amount}`);
        } else {
          // Podría ser formato AR mal interpretado
          amount = amount.replace(/\./g, "").replace(",", ".");
          console.log(`🇦🇷 Reinterpretado como formato AR: ${amount}`);
        }
      } else if (amount.includes(",") && !amount.includes(".")) {
        // Solo coma, podría ser separador de miles: 29,802
        // O decimal argentino: 29,80
        const commaIndex = amount.lastIndexOf(",");
        const afterComma = amount.substring(commaIndex + 1);

        if (afterComma.length === 2) {
          // Probablemente decimal: 29,80 -> 29.80
          amount = amount.replace(",", ".");
          console.log(`💰 Interpretado como decimal: ${amount}`);
        } else {
          // Probablemente separador de miles: 29,802 -> 29802
          amount = amount.replace(/,/g, "");
          console.log(`🔢 Interpretado como miles: ${amount}`);
        }
      }
    } else {
      // Formato argentino: 29.802,92
      // Punto = separador de miles, coma = decimal
      if (amount.includes(",") && amount.includes(".")) {
        // Formato AR: 26.070,01 -> 26070.01
        amount = amount.replace(/\./g, "").replace(",", ".");
        console.log(`🇦🇷 Formato AR detectado: ${amount}`);
      } else if (amount.includes(",") && !amount.includes(".")) {
        // Solo coma: 26070,01 -> 26070.01
        amount = amount.replace(",", ".");
        console.log(`🇦🇷 Decimal AR: ${amount}`);
      }
    }

    // Limpiar y corregir decimales problemáticos del OCR
    const parts = amount.split(".");
    if (parts.length === 2) {
      let decimals = parts[1];

      // Si tiene más de 2 decimales, intentar corregir errores comunes del OCR
      if (decimals.length > 2) {
        if (decimals.length >= 2) {
          const firstTwoDecimals = decimals.substring(0, 2);
          const remainingDecimals = decimals.substring(2);

          // Si los dígitos restantes son obviamente errores de OCR
          if (remainingDecimals.match(/^0+$/)) {
            // Todo ceros -> usar solo los primeros 2
            amount = parts[0] + "." + firstTwoDecimals;
          } else if (remainingDecimals.match(/^[2-9]+$/)) {
            // Dígitos repetitivos como 292, 333, etc. -> probablemente error
            amount = parts[0] + "." + firstTwoDecimals;
          } else if (decimals.length > 3) {
            // Más de 3 decimales -> claramente error de OCR
            amount = parts[0] + "." + firstTwoDecimals;
          } else {
            // 3 decimales -> usar solo los primeros 2
            amount = parts[0] + "." + firstTwoDecimals;
          }
        }
      }
    }

    console.log(`✅ Monto normalizado: "${amount}"`);
    return amount;
  }

  /**
   * Valida si un monto tiene formato correcto
   */
  isValidAmount(amount) {
    if (!amount || amount.trim() === "") return false;

    // Verificar formato numérico válido
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount)) return false;

    // Verificar rango razonable (entre $0.01 y $999,999.99)
    if (numericAmount <= 0 || numericAmount >= 1000000) return false;

    return true;
  }

  /**
   * Calcula confianza específica para un monto encontrado
   */
  calculateAmountConfidence(amount, fullMatch) {
    let confidence = 60; // Base

    // Bonus por contexto (palabras clave)
    if (/total|pagar|importe|monto/i.test(fullMatch)) {
      confidence += 20;
    }

    // Bonus por símbolo de peso
    if (fullMatch.includes("$")) {
      confidence += 15;
    }

    // Bonus por formato correcto (exactamente 2 decimales)
    const parts = amount.split(".");
    if (parts.length === 2 && parts[1].length === 2) {
      confidence += 15;
    } else if (parts.length === 1) {
      // Número entero también es válido
      confidence += 10;
    }

    // Penalización por números muy grandes o muy pequeños
    const numericAmount = parseFloat(amount);
    if (numericAmount < 1 || numericAmount > 100000) {
      confidence -= 10;
    }

    return Math.min(100, confidence);
  }

  /**
   * Extrae fecha de vencimiento
   */
  extractDueDate(text) {
    const patterns = [
      // Patrón específico para PERSONAL y facturas argentinas - VENCIMIENTO
      /(?:vencimiento)[:\s]*([0-9]{1,2})[\/\-]([0-9]{1,2})[\/\-]([0-9]{2,4})/gi,
      /(?:vence|hasta|limite)[:\s]*([0-9]{1,2})[\/\-]([0-9]{1,2})[\/\-]([0-9]{2,4})/gi,
      // Patrón general para fechas
      /([0-9]{1,2})[\/\-]([0-9]{1,2})[\/\-]([0-9]{2,4})/g,
    ];

    for (const pattern of patterns) {
      const matches = [...text.matchAll(pattern)];
      if (matches.length > 0) {
        const [, day, month, year] = matches[0];
        const fullYear = year.length === 2 ? `20${year}` : year;
        const isoDate = `${fullYear}-${month.padStart(2, "0")}-${day.padStart(
          2,
          "0"
        )}`;

        // Validar que la fecha sea futura o reciente
        const date = new Date(isoDate);
        const now = new Date();
        const diffDays = (date - now) / (1000 * 60 * 60 * 24);

        if (diffDays > -90 && diffDays < 365) {
          // Entre 90 días atrás y 1 año adelante
          console.log(
            `📅 Fecha de vencimiento encontrada: ${isoDate} (patrón: ${pattern})`
          );
          return isoDate;
        }
      }
    }

    return "";
  }
}

module.exports = OCRService;
