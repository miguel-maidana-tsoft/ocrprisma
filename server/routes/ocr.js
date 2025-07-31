const express = require("express");
const path = require("path");
const fs = require("fs-extra");
const OCRService = require("../services/ocrService");

const router = express.Router();
const ocrService = new OCRService();

/**
 * POST /api/ocr/process
 * Procesar archivo con OCR y extraer datos de factura
 */
router.post("/process", async (req, res) => {
  const startTime = Date.now();
  let filePath = null;

  // Aumentar timeout para procesamiento de PDF
  req.setTimeout(90000); // 90 segundos
  res.setTimeout(90000); // 90 segundos

  try {
    const { fileId, extractFields = true } = req.body;

    if (!fileId) {
      return res.status(400).json({
        error: "ID de archivo requerido",
        code: "MISSING_FILE_ID",
      });
    }

    // Buscar archivo en uploads
    const uploadsDir = path.join(__dirname, "../uploads");
    const files = await fs.readdir(uploadsDir);
    const file = files.find((f) => f.startsWith(fileId));

    if (!file) {
      return res.status(404).json({
        error: "Archivo no encontrado",
        code: "FILE_NOT_FOUND",
      });
    }

    filePath = path.join(uploadsDir, file);
    const fileExtension = path.extname(file).toLowerCase();

    console.log("🔄 Iniciando procesamiento OCR:", {
      fileId,
      fileName: file,
      extension: fileExtension,
      extractFields,
    });

    let ocrResult;

    // Procesar según tipo de archivo
    if (fileExtension === ".pdf") {
      ocrResult = await ocrService.processPDF(filePath);
    } else {
      ocrResult = await ocrService.processImage(filePath);
    }

    // Verificar que se extrajo texto
    if (!ocrResult.text || ocrResult.text.trim().length < 10) {
      return res.status(400).json({
        error:
          "No se pudo extraer texto del archivo. Verifica que la imagen sea clara y legible.",
        code: "NO_TEXT_EXTRACTED",
        processingTime: Date.now() - startTime,
      });
    }

    let result = {
      success: true,
      processingTime: Date.now() - startTime,
      textLength: ocrResult.text.length,
      extractedText:
        ocrResult.text.substring(0, 1000) +
        (ocrResult.text.length > 1000 ? "..." : ""),
      ocrConfidence: ocrResult.ocrConfidence,
    };

    // Extraer campos específicos si se solicita
    if (extractFields) {
      const invoiceData = ocrService.extractInvoiceData(
        ocrResult.text,
        ocrResult.ocrConfidence
      );
      result.invoiceData = invoiceData;
      result.fieldsExtracted = Object.keys(invoiceData).filter(
        (key) =>
          key !== "confidence" &&
          key !== "details" &&
          invoiceData[key] &&
          invoiceData[key] !== ""
      ).length;
    }

    console.log("✅ Procesamiento completado:", {
      fileId,
      processingTime: result.processingTime,
      textLength: result.textLength,
      fieldsExtracted: result.fieldsExtracted || 0,
    });

    // Programar limpieza del archivo (opcional, mantener para debug)
    if (process.env.NODE_ENV === "production") {
      setTimeout(async () => {
        try {
          await fs.remove(filePath);
          console.log("🗑️ Archivo temporal eliminado:", filePath);
        } catch (error) {
          console.error("Error eliminando archivo temporal:", error);
        }
      }, 5 * 60 * 1000); // 5 minutos
    }

    res.json(result);
  } catch (error) {
    console.error("❌ Error en procesamiento OCR:", error);

    // Limpiar archivo en caso de error
    if (filePath) {
      await fs.remove(filePath).catch(console.error);
    }

    res.status(500).json({
      error: "Error procesando archivo",
      message: error.message,
      code: "PROCESSING_ERROR",
      processingTime: Date.now() - startTime,
    });
  }
});

/**
 * POST /api/ocr/validate
 * Validar datos extraídos manualmente corregidos por el usuario
 */
router.post("/validate", async (req, res) => {
  try {
    const { empresa, codigo_pago, monto, vencimiento } = req.body;

    const errors = [];
    const warnings = [];

    // Validar empresa
    if (!empresa || empresa.trim() === "") {
      errors.push("Empresa es requerida");
    }

    // Validar código de pago
    if (!codigo_pago || codigo_pago.trim() === "") {
      errors.push("Código de pago es requerido");
    } else if (!/^[0-9]{6,20}$/.test(codigo_pago.replace(/\s/g, ""))) {
      warnings.push(
        "El código de pago debería ser numérico y tener entre 6-20 dígitos"
      );
    }

    // Validar monto
    if (!monto || monto.trim() === "") {
      errors.push("Monto es requerido");
    } else {
      const montoNum = parseFloat(
        monto.replace(/[^0-9.,]/g, "").replace(",", ".")
      );
      if (isNaN(montoNum) || montoNum <= 0) {
        errors.push("Monto debe ser un número válido mayor a 0");
      } else if (montoNum > 1000000) {
        warnings.push("El monto parece muy alto, verifica que sea correcto");
      }
    }

    // Validar fecha de vencimiento
    if (!vencimiento || vencimiento.trim() === "") {
      errors.push("Fecha de vencimiento es requerida");
    } else {
      const fechaVenc = new Date(vencimiento);
      const ahora = new Date();
      const diffDays = (fechaVenc - ahora) / (1000 * 60 * 60 * 24);

      if (isNaN(fechaVenc.getTime())) {
        errors.push("Fecha de vencimiento inválida");
      } else if (diffDays < -30) {
        warnings.push("La factura parece estar vencida hace más de 30 días");
      } else if (diffDays > 365) {
        warnings.push(
          "La fecha de vencimiento parece estar muy lejos en el futuro"
        );
      }
    }

    const isValid = errors.length === 0;

    console.log("🔍 Validation result:", {
      isValid,
      errors,
      warnings,
      data: req.body,
    });

    res.json({
      valid: isValid,
      errors,
      warnings,
      data: {
        empresa: empresa?.trim(),
        codigo_pago: codigo_pago?.trim(),
        monto: monto?.trim(),
        vencimiento: vencimiento?.trim(),
      },
    });
  } catch (error) {
    console.error("❌ Error validando datos:", error);
    res.status(500).json({
      error: "Error validando datos",
      message: error.message,
      code: "VALIDATION_ERROR",
    });
  }
});

/**
 * GET /api/ocr/companies
 * Obtener lista de empresas soportadas
 */
router.get("/companies", (req, res) => {
  const companies = [
    {
      name: "AYSA",
      fullName: "Agua y Saneamientos Argentinos",
      category: "Servicios",
    },
    {
      name: "EDESUR",
      fullName: "Empresa Distribuidora Sur",
      category: "Electricidad",
    },
    {
      name: "EDENOR",
      fullName: "Empresa Distribuidora Norte",
      category: "Electricidad",
    },
    { name: "MOVISTAR", fullName: "Movistar Argentina", category: "Telefonía" },
    { name: "CLARO", fullName: "Claro Argentina", category: "Telefonía" },
    { name: "PERSONAL", fullName: "Personal Argentina", category: "Telefonía" },
    { name: "METROGAS", fullName: "Metrogas", category: "Gas" },
    { name: "NATURGY", fullName: "Naturgy", category: "Gas" },
    { name: "TELECENTRO", fullName: "Telecentro", category: "Internet/TV" },
    { name: "FIBERTEL", fullName: "Fibertel", category: "Internet/TV" },
  ];

  res.json({
    companies,
    total: companies.length,
    categories: [...new Set(companies.map((c) => c.category))],
  });
});

module.exports = router;
