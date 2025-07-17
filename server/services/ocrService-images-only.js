const Tesseract = require("tesseract.js");
const sharp = require("sharp");
const fs = require("fs-extra");
const path = require("path");

class OCRService {
  constructor() {
    this.tesseractOptions = {
      logger: (m) => console.log("🔍 Tesseract:", m),
      tessedit_pageseg_mode: "1",
      tessedit_ocr_engine_mode: "2",
      preserve_interword_spaces: "1",
    };
  }

  async processImage(imagePath) {
    try {
      console.log("🔍 Iniciando procesamiento OCR para:", imagePath);

      // Verificar si es PDF y rechazar
      if (path.extname(imagePath).toLowerCase() === ".pdf") {
        console.log("❌ PDF detectado - versión solo imágenes");
        throw new Error(
          "Procesamiento de PDFs temporalmente deshabilitado. Por favor, convierte el PDF a imagen (JPG/PNG) y vuelve a intentar."
        );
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

      // Extraer datos de factura usando IA
      const invoiceData = this.extractInvoiceData(text);

      return {
        success: true,
        text,
        ...invoiceData,
      };
    } catch (error) {
      console.error("❌ Error en OCR:", error);
      throw new Error(`Error en procesamiento OCR: ${error.message}`);
    }
  }

  async preprocessImage(imagePath) {
    try {
      const tempPath = path.join(
        path.dirname(imagePath),
        `processed_${Date.now()}_${path.basename(imagePath)}`
      );

      await sharp(imagePath)
        .greyscale()
        .normalize()
        .sharpen({ sigma: 1.5 })
        .resize({
          width: null,
          height: 1200,
          withoutEnlargement: true,
        })
        .png()
        .toFile(tempPath);

      console.log("✅ Imagen preprocesada:", tempPath);
      return tempPath;
    } catch (error) {
      console.error("❌ Error en preprocesamiento:", error);
      return imagePath; // Usar imagen original si falla el preprocesamiento
    }
  }

  extractInvoiceData(text) {
    console.log("🧠 Iniciando extracción inteligente de datos...");

    const empresaPatterns = {
      EDESUR: {
        company: /EDESUR|EMPRESA\s+DISTRIBUIDORA/i,
        amount: /TOTAL\s*:\s*\$\s*([\d.,]+)/i,
        dueDate: /VENCIMIENTO.*?(\d{2}\/\d{2}\/\d{4})/i,
        customerCode: /CLIENTE\s*:\s*(\d+)/i,
      },
      AYSA: {
        company: /AYSA|AGUA\s+Y\s+SANEAMIENTOS/i,
        amount: /TOTAL\s+A\s+PAGAR.*?\$\s*([\d.,]+)/i,
        dueDate: /FECHA.*?VENCIMIENTO.*?(\d{2}\/\d{2}\/\d{4})/i,
        customerCode: /CUENTA\s*:\s*(\d+)/i,
      },
      MOVISTAR: {
        company: /MOVISTAR|TELEFONICA/i,
        amount: /TOTAL.*?\$\s*([\d.,]+)/i,
        dueDate: /VENCIMIENTO.*?(\d{2}\/\d{2}\/\d{4})/i,
        customerCode: /CLIENTE\s*:\s*(\d+)/i,
      },
      CLARO: {
        company: /CLARO|CABLEVISIÓN/i,
        amount: /TOTAL.*?\$\s*([\d.,]+)/i,
        dueDate: /VENCE.*?(\d{2}\/\d{2}\/\d{4})/i,
        customerCode: /CUENTA\s*:\s*(\d+)/i,
      },
      PERSONAL: {
        company: /PERSONAL|TELECOM/i,
        amount: /IMPORTE.*?\$\s*([\d.,]+)/i,
        dueDate: /VENCIMIENTO.*?(\d{2}\/\d{2}\/\d{4})/i,
        customerCode: /LÍNEA\s*:\s*(\d+)/i,
      },
      TELECOM: {
        company: /TELECOM|ARNET/i,
        amount: /TOTAL.*?\$\s*([\d.,]+)/i,
        dueDate: /VENCIMIENTO.*?(\d{2}\/\d{2}\/\d{4})/i,
        customerCode: /CLIENTE\s*:\s*(\d+)/i,
      },
      METROGAS: {
        company: /METROGAS|GAS\s+NATURAL/i,
        amount: /TOTAL.*?\$\s*([\d.,]+)/i,
        dueDate: /VENCIMIENTO.*?(\d{2}\/\d{2}\/\d{4})/i,
        customerCode: /SUMINISTRO\s*:\s*(\d+)/i,
      },
      NATURGY: {
        company: /NATURGY|GAS\s+NATURAL\s+BAN/i,
        amount: /TOTAL.*?\$\s*([\d.,]+)/i,
        dueDate: /VENCIMIENTO.*?(\d{2}\/\d{2}\/\d{4})/i,
        customerCode: /CLIENTE\s*:\s*(\d+)/i,
      },
      OSDE: {
        company: /OSDE|OBRA\s+SOCIAL/i,
        amount: /IMPORTE.*?\$\s*([\d.,]+)/i,
        dueDate: /VENCIMIENTO.*?(\d{2}\/\d{2}\/\d{4})/i,
        customerCode: /BENEFICIARIO\s*:\s*(\d+)/i,
      },
      GALENO: {
        company: /GALENO|MEDICINA\s+PREPAGA/i,
        amount: /TOTAL.*?\$\s*([\d.,]+)/i,
        dueDate: /VENCIMIENTO.*?(\d{2}\/\d{2}\/\d{4})/i,
        customerCode: /SOCIO\s*:\s*(\d+)/i,
      },
    };

    // Buscar empresa
    let detectedCompany = "DESCONOCIDA";
    let patterns = null;

    for (const [empresa, empresaPatterns] of Object.entries(empresaPatterns)) {
      if (empresaPatterns.company.test(text)) {
        detectedCompany = empresa;
        patterns = empresaPatterns;
        console.log(`🎯 Empresa detectada: ${empresa}`);
        break;
      }
    }

    // Extraer datos específicos
    let amount = "No detectado";
    let dueDate = "No detectado";
    let customerCode = "No detectado";
    let confidence = 0;

    if (patterns) {
      // Extraer monto
      const amountMatch = text.match(patterns.amount);
      if (amountMatch) {
        amount = amountMatch[1];
        confidence += 25;
      }

      // Extraer fecha de vencimiento
      const dueDateMatch = text.match(patterns.dueDate);
      if (dueDateMatch) {
        dueDate = dueDateMatch[1];
        confidence += 25;
      }

      // Extraer código de cliente
      const customerMatch = text.match(patterns.customerCode);
      if (customerMatch) {
        customerCode = customerMatch[1];
        confidence += 25;
      }

      // Bonus por empresa detectada
      confidence += 25;
    }

    const result = {
      company: detectedCompany,
      amount,
      dueDate,
      customerCode,
      confidence: Math.min(confidence, 100),
    };

    console.log("🎯 Datos extraídos:", result);
    return result;
  }
}

module.exports = new OCRService();
