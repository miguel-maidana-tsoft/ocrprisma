const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs-extra");
const OCRServiceEnhanced = require("../services/ocrServiceEnhanced");

const router = express.Router();

// Configurar multer para subida de archivos
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    console.log(`[STORAGE] Configurando destino para: ${file.originalname}`);
    const uploadDir = path.join(__dirname, "../uploads");
    fs.ensureDirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const newFilename =
      "commercial-" + uniqueSuffix + path.extname(file.originalname);
    console.log(`[STORAGE] Generando filename: ${newFilename}`);
    cb(null, newFilename);
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    console.log(`[MULTER] Archivo recibido:`, {
      fieldname: file.fieldname,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    });

    // Validar tipos de archivo permitidos
    const allowedMimes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/tiff",
      "application/pdf",
    ];

    if (allowedMimes.includes(file.mimetype)) {
      console.log(` [MULTER] Archivo aceptado: ${file.originalname}`);
      cb(null, true);
    } else {
      console.log(`❌ [MULTER] Archivo rechazado: ${file.mimetype}`);
      cb(
        new Error(
          `Tipo de archivo no soportado: ${file.mimetype}. Tipos permitidos: JPG, PNG, WEBP, TIFF, PDF`
        ),
        false
      );
    }
  },
});

// Middleware de autenticación simple (API Key)
const authenticateAPIKey = (req, res, next) => {
  const apiKey = req.header("X-API-Key") || req.query.api_key;

  // Lista de API Keys válidas (en producción esto estaría en BD)
  const validAPIKeys = [
    "PRISMA_DEMO_2025",
    "CLIENTE_TEST_KEY",
    "POSTMAN_TEST_KEY",
  ];

  if (!apiKey) {
    return res.status(401).json({
      error: "API_KEY_MISSING",
      message:
        "Se requiere API Key. Incluir en header 'X-API-Key' o query parameter 'api_key'",
    });
  }

  if (!validAPIKeys.includes(apiKey)) {
    return res.status(403).json({
      error: "API_KEY_INVALID",
      message: "API Key inválida",
    });
  }

  req.apiKey = apiKey;
  next();
};

// Middleware de manejo de errores de multer
const handleUploadError = (error, req, res, next) => {
  console.log(`❌ [UPLOAD ERROR]`, {
    error: error.message,
    code: error.code,
    field: error.field,
  });

  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        error: "FILE_TOO_LARGE",
        message: "El archivo excede el límite de 50MB",
      });
    }
    if (error.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        error: "INVALID_FIELD",
        message: "Campo de archivo incorrecto. Usar 'invoice'",
      });
    }
  }

  return res.status(400).json({
    error: "UPLOAD_ERROR",
    message: error.message,
  });
};

/**
 * @swagger
 * components:
 *   schemas:
 *     OCRResponse:
 *       type: object
 *       properties:
 *         id_cliente:
 *           type: string
 *           description: Código de cliente extraído de la factura
 *           example: "01234670"
 *         sigla_empresa:
 *           type: string
 *           description: Código de la empresa (ESUR, AYSA, etc.)
 *           example: "ESUR"
 *         nombre_empresa:
 *           type: string
 *           description: Nombre completo de la empresa
 *           example: "Edesur"
 *         monto_pagar:
 *           type: string
 *           description: Monto a pagar en formato decimal
 *           example: "29802.92"
 *         fecha_vencimiento:
 *           type: string
 *           format: date
 *           description: Fecha de vencimiento en formato YYYY-MM-DD
 *           example: "2025-07-25"
 *         _metadata:
 *           type: object
 *           properties:
 *             procesamiento_tiempo_ms:
 *               type: number
 *               example: 2543
 *             archivo_procesado:
 *               type: string
 *               example: "factura.jpg"
 *             tamaño_archivo_bytes:
 *               type: number
 *               example: 172000
 *             api_key_usado:
 *               type: string
 *               example: "PRISMA_DEMO_2025"
 *             timestamp:
 *               type: string
 *               format: date-time
 *               example: "2025-08-08T19:30:00.000Z"
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           description: Código del error
 *         message:
 *           type: string
 *           description: Descripción del error
 *         timestamp:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/commercial/ocr-process:
 *   post:
 *     summary: Procesar factura con OCR (Servicio Comercial)
 *     description: |
 *       Extrae datos estructurados de facturas de servicios públicos utilizando OCR avanzado.
 *
 *       **Empresas soportadas:** Edesur, Aysa, Metrogas, Telecom, y más.
 *
 *       **Formatos soportados:** JPG, PNG, WEBP, TIFF, PDF (hasta 50MB)
 *     tags:
 *       - OCR Processing
 *     security:
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - invoice
 *             properties:
 *               invoice:
 *                 type: string
 *                 format: binary
 *                 description: Imagen o PDF de la factura a procesar
 *     responses:
 *       200:
 *         description: Procesamiento exitoso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/OCRResponse'
 *       400:
 *         description: Error en la solicitud (archivo faltante o inválido)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               file_missing:
 *                 summary: Archivo faltante
 *                 value:
 *                   error: "FILE_MISSING"
 *                   message: "Se requiere un archivo de factura. Usar campo 'invoice' en multipart/form-data"
 *               file_type_invalid:
 *                 summary: Tipo de archivo no soportado
 *                 value:
 *                   error: "UPLOAD_ERROR"
 *                   message: "Tipo de archivo no soportado: image/bmp. Tipos permitidos: JPG, PNG, WEBP, TIFF, PDF"
 *       401:
 *         description: API Key faltante
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: "API_KEY_MISSING"
 *               message: "Se requiere API Key. Incluir en header 'X-API-Key' o query parameter 'api_key'"
 *       403:
 *         description: API Key inválida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: "API_KEY_INVALID"
 *               message: "API Key inválida"
 *       413:
 *         description: Archivo muy grande
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: "FILE_TOO_LARGE"
 *               message: "El archivo excede el límite de 50MB"
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               error: "PROCESSING_ERROR"
 *               message: "Error interno procesando la factura"
 */
router.post(
  "/ocr-process",
  authenticateAPIKey,
  (req, res, next) => {
    console.log(`[REQUEST] Iniciando procesamiento OCR`);
    console.log(`[HEADERS] Content-Type:`, req.headers["content-type"]);
    console.log(`[BODY KEYS]`, Object.keys(req.body || {}));

    upload.single("invoice")(req, res, (err) => {
      if (err) {
        console.log(`❌ [MULTER ERROR]`, err.message);
        return handleUploadError(err, req, res, next);
      }
      console.log(
        ` [MULTER SUCCESS] Archivo procesado:`,
        req.file ? "SÍ" : "NO"
      );
      next();
    });
  },
  async (req, res) => {
    const startTime = Date.now();
    let filePath = null;

    console.log(`[DEBUG] Request recibido:`, {
      headers: req.headers,
      body: req.body,
      files: req.files,
      file: req.file ? "SI" : "NO",
      apiKey: req.apiKey,
    });

    try {
      // Validar que se subió un archivo
      if (!req.file) {
        console.log(`❌ [DEBUG] No se encontró archivo. Detalles:`, {
          reqFile: req.file,
          reqFiles: req.files,
          reqBody: req.body,
          contentType: req.headers["content-type"],
        });

        return res.status(400).json({
          error: "FILE_MISSING",
          message:
            "Se requiere un archivo de factura. Usar campo 'invoice' en multipart/form-data",
        });
      }

      filePath = req.file.path;
      console.log(
        `[COMMERCIAL] Procesando factura para API Key: ${req.apiKey}`
      );
      console.log(
        `📁 Archivo: ${req.file.originalname} (${req.file.size} bytes)`
      );

      // Inicializar OCR Service
      const ocrService = new OCRServiceEnhanced();
      await ocrService.initialize();

      // Procesar la imagen
      const resultado = await ocrService.processImageEnhanced(filePath);

      // Preparar respuesta en formato comercial estándar
      const respuestaComercial = {
        id_cliente: resultado.datos?.codigo_pago || null,
        sigla_empresa: resultado.empresa?.empresa?.codigo || null,
        nombre_empresa:
          resultado.empresa?.empresa?.nombre ||
          resultado.datos?.empresa ||
          null,
        monto_pagar: resultado.datos?.monto || null,
        fecha_vencimiento: resultado.datos?.vencimiento || null,
      };

      // Agregar metadatos del procesamiento (opcional)
      const metadatos = {
        procesamiento_tiempo_ms: Date.now() - startTime,
        archivo_procesado: req.file.originalname,
        tamaño_archivo_bytes: req.file.size,
        api_key_usado: req.apiKey,
        timestamp: new Date().toISOString(),
      };

      // Limpiar archivo temporal
      try {
        if (fs.existsSync(filePath)) {
          await fs.unlink(filePath);
        }
      } catch (cleanupError) {
        console.warn(
          `⚠️ No se pudo eliminar archivo temporal: ${cleanupError.message}`
        );
      }

      // Log del resultado para monitoreo
      console.log(` [COMMERCIAL] Procesamiento exitoso:`, respuestaComercial);

      // Respuesta exitosa
      res.status(200).json({
        ...respuestaComercial,
        _metadata: metadatos,
      });
    } catch (error) {
      console.error("❌ [COMMERCIAL] Error procesando factura:", error);

      // Limpiar archivo temporal en caso de error
      if (filePath) {
        try {
          if (fs.existsSync(filePath)) {
            await fs.unlink(filePath);
          }
        } catch (cleanupError) {
          console.warn(`⚠️ Error limpiando archivo: ${cleanupError.message}`);
        }
      }

      // Respuesta de error estandarizada
      res.status(500).json({
        error: "PROCESSING_ERROR",
        message: "Error interno procesando la factura",
        details:
          process.env.NODE_ENV === "development" ? error.message : undefined,
        timestamp: new Date().toISOString(),
      });
    }
  }
);

/**
 * @swagger
 * /api/commercial/health:
 *   get:
 *     summary: Health check del servicio comercial
 *     description: Verificar el estado del servicio y validar API Key
 *     tags:
 *       - System
 *     security:
 *       - ApiKeyAuth: []
 *     responses:
 *       200:
 *         description: Servicio operativo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "OK"
 *                 service:
 *                   type: string
 *                   example: "PRISMA Commercial OCR API"
 *                 version:
 *                   type: string
 *                   example: "1.0.0"
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 api_key:
 *                   type: string
 *                   example: "PRISMA_DEMO_2025"
 */
router.get("/health", authenticateAPIKey, (req, res) => {
  res.json({
    status: "OK",
    service: "PRISMA Commercial OCR API",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    api_key: req.apiKey,
  });
});

/**
 * @swagger
 * /api/commercial/info:
 *   get:
 *     summary: Información del servicio comercial
 *     description: Obtener información detallada sobre el API, formatos soportados y configuración
 *     tags:
 *       - System
 *     security:
 *       - ApiKeyAuth: []
 *     responses:
 *       200:
 *         description: Información del servicio
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 service_name:
 *                   type: string
 *                   example: "PRISMA Commercial OCR API"
 *                 version:
 *                   type: string
 *                   example: "1.0.0"
 *                 description:
 *                   type: string
 *                 supported_formats:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["JPG", "JPEG", "PNG", "WEBP", "TIFF", "PDF"]
 *                 max_file_size:
 *                   type: string
 *                   example: "50MB"
 *                 response_format:
 *                   type: object
 *                 authentication:
 *                   type: object
 *                 contact:
 *                   type: object
 */
router.get("/info", authenticateAPIKey, (req, res) => {
  res.json({
    service_name: "PRISMA Commercial OCR API",
    version: "1.0.0",
    description:
      "Servicio de extracción de datos de facturas para empresas abonadas",
    supported_formats: ["JPG", "JPEG", "PNG", "WEBP", "TIFF", "PDF"],
    max_file_size: "50MB",
    response_format: {
      id_cliente: "string",
      sigla_empresa: "string",
      nombre_empresa: "string",
      monto_pagar: "string",
      fecha_vencimiento: "string (YYYY-MM-DD)",
    },
    authentication: {
      method: "API Key",
      header: "X-API-Key",
      query_param: "api_key",
    },
    contact: {
      support: "soporte@prisma.com.ar",
      documentation: "/api/commercial/docs",
    },
  });
});

/**
 * @swagger
 * /api/commercial/empresas:
 *   get:
 *     summary: Listar empresas soportadas
 *     description: |
 *       Obtener la lista completa de empresas que están configuradas en la base de datos
 *       para el procesamiento de facturas OCR.
 *
 *       **Útil para:** Conocer qué empresas están soportadas antes de procesar facturas.
 *     tags:
 *       - Database
 *     security:
 *       - ApiKeyAuth: []
 *     responses:
 *       200:
 *         description: Lista de empresas exitosa
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: number
 *                   description: Total de empresas en la base de datos
 *                   example: 10
 *                 empresas:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: number
 *                         example: 9
 *                       nombre:
 *                         type: string
 *                         example: "Edesur"
 *                       codigo:
 *                         type: string
 *                         example: "ESUR"
 *                       rubro:
 *                         type: string
 *                         example: "ELEC"
 *                       cuit:
 *                         type: string
 *                         nullable: true
 *                         example: null
 *                       longitudId:
 *                         type: string
 *                         example: "8"
 *                       descripcion:
 *                         type: string
 *                         example: "Clave pago electronico"
 *                       ayuda:
 *                         type: string
 *                         example: ""
 *                 _metadata:
 *                   type: object
 *                   properties:
 *                     timestamp:
 *                       type: string
 *                       format: date-time
 *                     api_key_usado:
 *                       type: string
 *                       example: "PRISMA_DEMO_2025"
 *       401:
 *         description: API Key faltante
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: API Key inválida
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/empresas", authenticateAPIKey, async (req, res) => {
  try {
    console.log(`[EMPRESAS] Consultando empresas para API Key: ${req.apiKey}`);

    // Inicializar servicio de empresas
    const EmpresaService = require("../services/empresaServiceSQLite");
    const empresaService = new EmpresaService();
    await empresaService.initialize();

    // Obtener todas las empresas
    const empresas = await empresaService.obtenerTodas();

    console.log(` [EMPRESAS] ${empresas.length} empresas encontradas`);

    // Preparar respuesta
    const respuesta = {
      total: empresas.length,
      empresas: empresas,
      _metadata: {
        timestamp: new Date().toISOString(),
        api_key_usado: req.apiKey,
      },
    };

    res.status(200).json(respuesta);
  } catch (error) {
    console.error("❌ [EMPRESAS] Error consultando empresas:", error);

    res.status(500).json({
      error: "DATABASE_ERROR",
      message: "Error interno consultando la base de datos",
      details:
        process.env.NODE_ENV === "development" ? error.message : undefined,
      timestamp: new Date().toISOString(),
    });
  }
});

/**
 * @swagger
 * /api/commercial/test-upload:
 *   post:
 *     summary: Endpoint de prueba para debugging de uploads
 *     description: |
 *       Endpoint de diagnóstico para probar la subida de archivos.
 *       Útil para debugging cuando hay problemas con multipart/form-data.
 *     tags:
 *       - Testing
 *     security:
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               invoice:
 *                 type: string
 *                 format: binary
 *                 description: Archivo para prueba de upload
 *     responses:
 *       200:
 *         description: Test exitoso - archivo recibido correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 file_received:
 *                   type: boolean
 *                   example: true
 *                 file_info:
 *                   type: object
 *                   properties:
 *                     originalname:
 *                       type: string
 *                       example: "factura.jpg"
 *                     mimetype:
 *                       type: string
 *                       example: "image/jpeg"
 *                     size:
 *                       type: number
 *                       example: 172000
 *                     path:
 *                       type: string
 *                 debug:
 *                   type: object
 *                   description: Información de debugging
 *       400:
 *         description: Error en el test
 */
// Endpoint de prueba para debug
router.post("/test-upload", authenticateAPIKey, (req, res) => {
  console.log(`[TEST] Headers:`, req.headers);
  console.log(`[TEST] Content-Type:`, req.headers["content-type"]);
  console.log(`[TEST] Body keys:`, Object.keys(req.body || {}));
  console.log(`[TEST] Raw body:`, req.body);

  // Intentar procesar con multer
  upload.single("invoice")(req, res, (err) => {
    if (err) {
      console.log(`❌ [TEST] Multer error:`, err.message);
      return res.status(400).json({
        error: "MULTER_ERROR",
        message: err.message,
        debug: {
          headers: req.headers,
          body: req.body,
          files: req.files,
          file: req.file,
        },
      });
    }

    console.log(` [TEST] Multer success:`, {
      file: req.file ? "SÍ" : "NO",
      filename: req.file?.originalname,
      size: req.file?.size,
    });

    res.json({
      success: true,
      file_received: req.file ? true : false,
      file_info: req.file
        ? {
            originalname: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size,
            path: req.file.path,
          }
        : null,
      debug: {
        headers: req.headers,
        body: req.body,
        content_length: req.headers["content-length"],
      },
    });
  });
});

module.exports = router;
