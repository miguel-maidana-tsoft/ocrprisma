const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs-extra");
const OCRServiceEnhanced = require("../services/ocrServiceEnhanced");

const router = express.Router();

// Configurar multer para subida de archivos
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, "../uploads");
    fs.ensureDirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "enhanced-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB límite
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [".jpg", ".jpeg", ".png", ".pdf", ".tiff", ".bmp"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Tipo de archivo no soportado"));
    }
  },
});

// Inicializar servicio OCR Enhanced
const ocrServiceEnhanced = new OCRServiceEnhanced();
let serviceInitialized = false;

// Inicializar servicio al cargar el módulo
(async () => {
  try {
    await ocrServiceEnhanced.initialize();
    serviceInitialized = true;
    console.log("✅ OCR Service Enhanced inicializado en router");
  } catch (error) {
    console.error(
      "❌ Error inicializando OCR Service Enhanced en router:",
      error
    );
  }
})();

/**
 * POST /api/ocr-enhanced/process
 * Procesa imagen/PDF con lógica inteligente de empresas
 */
router.post("/process", upload.single("file"), async (req, res) => {
  let filePath = null;

  try {
    console.log("🚀 Iniciando procesamiento OCR Enhanced...");

    if (!serviceInitialized) {
      return res.status(503).json({
        success: false,
        error: "Servicio OCR Enhanced no inicializado",
        message:
          "El servicio se está inicializando, inténtelo de nuevo en unos segundos",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "No se proporcionó archivo",
        message: "Debe subir un archivo de imagen o PDF",
      });
    }

    filePath = req.file.path;
    console.log(
      `📁 Archivo recibido: ${req.file.originalname} (${req.file.size} bytes)`
    );
    console.log(`📍 Ubicación temporal: ${filePath}`);

    // Validar que el archivo existe
    if (!(await fs.pathExists(filePath))) {
      throw new Error("Archivo no encontrado después de la subida");
    }

    // Procesar con OCR Enhanced
    const startTime = Date.now();
    const resultado = await ocrServiceEnhanced.processImageEnhanced(filePath);
    const processingTime = Date.now() - startTime;

    console.log(`⏱️ Procesamiento completado en ${processingTime}ms`);

    // Preparar respuesta enriquecida
    const response = {
      success: true,
      data: {
        // Información del archivo
        archivo: {
          nombre: req.file.originalname,
          tamaño: req.file.size,
          tipo: req.file.mimetype,
        },

        // Empresa detectada
        empresa:
          resultado.empresa && resultado.empresa.empresa
            ? {
                nombre: resultado.empresa.empresa.nombre,
                cuit: resultado.empresa.empresa.cuit,
                codigo: resultado.empresa.empresa.codigo,
                confianza: resultado.empresa.confianza,
                estrategia: resultado.empresa.estrategia,
              }
            : {
                nombre: null,
                encontrada: false,
                empresa_detectada_ocr:
                  resultado.empresa?.empresaDetectadaOCR ||
                  resultado.datos?.empresa_detectada_ocr,
                mensaje:
                  resultado.empresa?.mensaje ||
                  resultado.datos?.mensaje_error ||
                  "Empresa no identificada",
              },

        // Datos extraídos
        factura: resultado.datos,

        // Metadatos del procesamiento
        procesamiento: {
          tiempo: processingTime,
          timestamp: new Date().toISOString(),
          confianza_ocr: resultado.ocrConfidence,
          confianza_final: resultado.datos.confidence,
          version: "Enhanced 2.0",
        },
      },
      message: "Procesamiento OCR Enhanced completado exitosamente",
    };

    res.json(response);
  } catch (error) {
    console.error("❌ Error en procesamiento OCR Enhanced:", error);

    res.status(500).json({
      success: false,
      error: error.message,
      message: "Error procesando archivo con OCR Enhanced",
      details: process.env.NODE_ENV === "development" ? error.stack : undefined,
    });
  } finally {
    // Limpiar archivo temporal
    if (filePath) {
      try {
        await fs.remove(filePath);
        console.log("🗑️ Archivo temporal eliminado");
      } catch (cleanupError) {
        console.error(
          "⚠️ Error eliminando archivo temporal:",
          cleanupError.message
        );
      }
    }
  }
});

/**
 * GET /api/ocr-enhanced/empresas
 * Obtiene lista de empresas disponibles
 */
router.get("/empresas", async (req, res) => {
  try {
    if (!serviceInitialized) {
      return res.status(503).json({
        success: false,
        error: "Servicio no inicializado",
      });
    }

    const empresas = ocrServiceEnhanced.empresaService.obtenerTodas();

    res.json({
      success: true,
      data: {
        empresas: empresas.map((emp) => ({
          id: emp.id,
          nombre: emp.nombre,
          cuit: emp.cuit,
          codigo: emp.codigo,
          tienePatron: !!emp.patronId,
          longitudId: emp.longitudId,
        })),
        total: empresas.length,
      },
      message: "Lista de empresas obtenida exitosamente",
    });
  } catch (error) {
    console.error("❌ Error obteniendo empresas:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/ocr-enhanced/buscar-empresa
 * Busca empresa por criterios
 */
router.post("/buscar-empresa", async (req, res) => {
  try {
    if (!serviceInitialized) {
      return res.status(503).json({
        success: false,
        error: "Servicio no inicializado",
      });
    }

    const { nombre, cuit, codigo } = req.body;

    if (!nombre && !cuit && !codigo) {
      return res.status(400).json({
        success: false,
        error: "Debe proporcionar al menos un criterio de búsqueda",
      });
    }

    const resultados = ocrServiceEnhanced.empresaService.buscarEmpresa({
      nombre,
      cuit,
      codigo,
    });

    res.json({
      success: true,
      data: {
        resultados: resultados.map((resultado) => ({
          empresa: {
            id: resultado.empresa.id,
            nombre: resultado.empresa.nombre,
            cuit: resultado.empresa.cuit,
            codigo: resultado.empresa.codigo,
          },
          confianza: resultado.confianza,
          tipo: resultado.tipo,
          criterio: resultado.criterio,
        })),
        total: resultados.length,
      },
      message: `Búsqueda completada, ${resultados.length} resultados encontrados`,
    });
  } catch (error) {
    console.error("❌ Error buscando empresa:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * POST /api/ocr-enhanced/validar-id
 * Valida ID de cliente según empresa
 */
router.post("/validar-id", async (req, res) => {
  try {
    if (!serviceInitialized) {
      return res.status(503).json({
        success: false,
        error: "Servicio no inicializado",
      });
    }

    const { empresaId, idCliente } = req.body;

    if (!empresaId || !idCliente) {
      return res.status(400).json({
        success: false,
        error: "Debe proporcionar empresaId e idCliente",
      });
    }

    // Buscar empresa
    const empresas = ocrServiceEnhanced.empresaService.obtenerTodas();
    const empresa = empresas.find((emp) => emp.id === parseInt(empresaId));

    if (!empresa) {
      return res.status(404).json({
        success: false,
        error: "Empresa no encontrada",
      });
    }

    // Validar ID
    const validacion = ocrServiceEnhanced.empresaService.validarIdCliente(
      empresa,
      idCliente
    );

    res.json({
      success: true,
      data: {
        empresa: {
          id: empresa.id,
          nombre: empresa.nombre,
        },
        idCliente,
        validacion,
      },
      message: validacion.valido ? "ID válido" : "ID no válido",
    });
  } catch (error) {
    console.error("❌ Error validando ID:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/ocr-enhanced/estadisticas
 * Obtiene estadísticas del servicio
 */
router.get("/estadisticas", async (req, res) => {
  try {
    if (!serviceInitialized) {
      return res.status(503).json({
        success: false,
        error: "Servicio no inicializado",
      });
    }

    const estadisticas = ocrServiceEnhanced.obtenerEstadisticas();

    res.json({
      success: true,
      data: estadisticas,
      message: "Estadísticas obtenidas exitosamente",
    });
  } catch (error) {
    console.error("❌ Error obteniendo estadísticas:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/ocr-enhanced/health
 * Verificación de salud del servicio
 */
router.get("/health", (req, res) => {
  res.json({
    success: true,
    data: {
      status: serviceInitialized ? "healthy" : "initializing",
      timestamp: new Date().toISOString(),
      version: "2.0",
    },
    message: "OCR Enhanced Service Health Check",
  });
});

module.exports = router;
