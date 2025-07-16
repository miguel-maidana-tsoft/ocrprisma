const Tesseract = require("tesseract.js");
const sharp = require("sharp");
const pdf = require("pdf-poppler");
const fs = require("fs-extra");
const path = require("path");

class OCRService {
  constructor() {
    this.tesseractOptions = {
      logger: (m) => console.log("OCR Progress:", m),
      tessedit_char_whitelist:
        "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,-/:$ ",
      tessedit_pageseg_mode: Tesseract.PSM.AUTO,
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
        console.log("❌ PDF detectado - deployment solo imágenes");
        throw new Error("Procesamiento de PDFs temporalmente deshabilitado en producción. Por favor, convierte el PDF a imagen (JPG/PNG) y vuelve a intentar.");
      }

      // Preprocesar imagen para mejorar OCR
      const processedImagePath = await this.preprocessImage(imagePath);

      // Ejecutar OCR
      const {
        data: { text },
      } = await Tesseract.recognize(
        processedImagePath,
        "spa+eng", // Español e inglés
        this.tesseractOptions
      );

      console.log("📄 Texto extraído:", text.substring(0, 500) + "...");

      // Limpiar archivo temporal si es diferente al original
      if (processedImagePath !== imagePath) {
        await fs.remove(processedImagePath);
      }

      return text;
    } catch (error) {
      console.error("❌ Error en OCR:", error);
      throw new Error(`Error en procesamiento OCR: ${error.message}`);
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
          "150", // resolución 150 DPI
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

      console.log(`📄 Imágenes generadas: ${imageFiles.length}`);

      if (imageFiles.length === 0) {
        throw new Error("No se generaron imágenes del PDF");
      }

      let fullText = "";

      // Procesar cada página generada
      for (let i = 0; i < imageFiles.length; i++) {
        const imagePath = path.join(outputDir, imageFiles[i]);

        if (await fs.pathExists(imagePath)) {
          console.log(`🔍 Procesando página ${i + 1}: ${imageFiles[i]}`);
          const pageText = await this.processImage(imagePath);
          fullText += `\n--- PÁGINA ${i + 1} ---\n${pageText}\n`;

          // Limpiar imagen temporal
          await fs.remove(imagePath);
        }
      }

      return fullText;
    } catch (error) {
      console.error("❌ Error procesando PDF:", error);
      throw new Error(`Error procesando PDF: ${error.message}`);
    }
  }

  /**
   * Preprocesa imagen para mejorar la calidad del OCR
   */
  async preprocessImage(imagePath) {
    try {
      // Crear nombre de archivo de salida único
      const parsedPath = path.parse(imagePath);
      const outputPath = path.join(
        parsedPath.dir,
        `${parsedPath.name}_processed.png`
      );

      await sharp(imagePath)
        .greyscale() // Convertir a escala de grises
        .normalize() // Normalizar contraste
        .sharpen() // Aplicar nitidez
        .resize({ width: 2000, height: 2000, fit: "inside" }) // Redimensionar manteniendo aspect ratio
        .png({ quality: 100 })
        .toFile(outputPath);

      console.log("🖼️ Imagen preprocesada:", outputPath);
      return outputPath;
    } catch (error) {
      console.error("❌ Error preprocesando imagen:", error);
      return imagePath; // Devolver original si falla el preprocesamiento
    }
  }

  /**
   * Extrae datos específicos de facturas usando IA/patrones
   */
  extractInvoiceData(text) {
    console.log("🤖 Extrayendo datos de factura...");

    const result = {
      empresa: this.extractCompany(text),
      codigo_pago: this.extractPaymentCode(text),
      monto: this.extractAmount(text),
      vencimiento: this.extractDueDate(text),
      confidence: 0,
    };

    // Calcular confianza basada en campos encontrados
    const fieldsFound =
      Object.values(result).filter((val) => val && val !== "").length - 1; // -1 por confidence
    result.confidence = Math.round((fieldsFound / 4) * 100);

    console.log("📊 Datos extraídos:", result);
    return result;
  }

  /**
   * Extrae nombre de empresa usando patrones conocidos
   */
  extractCompany(text) {
    const companies = [
      { name: "AYSA", patterns: [/AYSA/i, /Agua y Saneamientos/i] },
      { name: "EDESUR", patterns: [/EDESUR/i, /Empresa Distribuidora Sur/i] },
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
          console.log(`🏢 Empresa detectada: ${company.name}`);
          return company.name;
        }
      }
    }

    return "";
  }

  /**
   * Extrae código de pago/cliente
   */
  extractPaymentCode(text) {
    const patterns = [
      /(?:código|codigo|cód|cod|cliente|nro\.?\s*cliente|número\s*cliente)[:\s]*([0-9]{6,20})/gi,
      /(?:servicio|cuenta|ref|referencia)[:\s]*([0-9]{6,20})/gi,
      /\b([0-9]{8,20})\b/g, // Números largos genéricos
    ];

    for (const pattern of patterns) {
      const matches = [...text.matchAll(pattern)];
      if (matches.length > 0) {
        const code = matches[0][1] || matches[0][0];
        console.log(`🔢 Código encontrado: ${code}`);
        return code;
      }
    }

    return "";
  }

  /**
   * Extrae monto a pagar
   */
  extractAmount(text) {
    const patterns = [
      /(?:total|importe|monto|pagar|pesos?)[:\s]*\$?\s*([0-9]{1,3}(?:[.,][0-9]{3})*[.,][0-9]{2})/gi,
      /\$\s*([0-9]{1,3}(?:[.,][0-9]{3})*[.,][0-9]{2})/g,
      /([0-9]{1,3}(?:[.,][0-9]{3})*[.,][0-9]{2})\s*(?:pesos?|\$)/gi,
    ];

    for (const pattern of patterns) {
      const matches = [...text.matchAll(pattern)];
      if (matches.length > 0) {
        let amount = matches[0][1];
        // Normalizar formato de número (usar punto como decimal)
        amount = amount.replace(",", ".");
        console.log(`💰 Monto encontrado: ${amount}`);
        return amount;
      }
    }

    return "";
  }

  /**
   * Extrae fecha de vencimiento
   */
  extractDueDate(text) {
    const patterns = [
      /(?:vence|vencimiento|hasta|limite)[:\s]*([0-9]{1,2})[\/\-]([0-9]{1,2})[\/\-]([0-9]{2,4})/gi,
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
          console.log(`📅 Fecha de vencimiento encontrada: ${isoDate}`);
          return isoDate;
        }
      }
    }

    return "";
  }
}

module.exports = OCRService;
