const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs-extra");
const { v4: uuidv4 } = require("uuid");

const router = express.Router();

// Configuración de almacenamiento temporal
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads");
    await fs.ensureDir(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}_${Date.now()}${path.extname(
      file.originalname
    )}`;
    cb(null, uniqueName);
  },
});

// Filtros de archivo
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "application/pdf",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Tipo de archivo no soportado. Solo se permiten imágenes (JPEG, PNG, GIF) y PDF."
      ),
      false
    );
  }
};

// Configuración de multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
    files: 1, // Solo un archivo a la vez
  },
});

/**
 * POST /api/upload
 * Subir archivo para procesamiento OCR
 */
router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "No se proporcionó ningún archivo",
        code: "NO_FILE",
      });
    }

    console.log("📁 Archivo recibido:", {
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
    });

    // Validar tamaño
    if (req.file.size > 50 * 1024 * 1024) {
      await fs.remove(req.file.path); // Limpiar archivo
      return res.status(400).json({
        error: "El archivo es demasiado grande. Máximo 50MB.",
        code: "FILE_TOO_LARGE",
      });
    }

    // Respuesta exitosa
    res.json({
      message: "Archivo subido exitosamente",
      file: {
        id: path.basename(req.file.path, path.extname(req.file.path)),
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        uploadTime: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Error subiendo archivo:", error);

    // Limpiar archivo si existe
    if (req.file && req.file.path) {
      await fs.remove(req.file.path).catch(console.error);
    }

    res.status(500).json({
      error: "Error interno del servidor",
      message: error.message,
      code: "UPLOAD_ERROR",
    });
  }
});

/**
 * DELETE /api/upload/:fileId
 * Eliminar archivo temporal
 */
router.delete("/:fileId", async (req, res) => {
  try {
    const { fileId } = req.params;
    const uploadsDir = path.join(__dirname, "../uploads");

    // Buscar archivo por ID (sin extensión)
    const files = await fs.readdir(uploadsDir);
    const file = files.find((f) => f.startsWith(fileId));

    if (!file) {
      return res.status(404).json({
        error: "Archivo no encontrado",
        code: "FILE_NOT_FOUND",
      });
    }

    const filePath = path.join(uploadsDir, file);
    await fs.remove(filePath);

    console.log("🗑️ Archivo eliminado:", filePath);

    res.json({
      message: "Archivo eliminado exitosamente",
      fileId: fileId,
    });
  } catch (error) {
    console.error("❌ Error eliminando archivo:", error);
    res.status(500).json({
      error: "Error eliminando archivo",
      message: error.message,
      code: "DELETE_ERROR",
    });
  }
});

/**
 * GET /api/upload/cleanup
 * Limpiar archivos temporales antiguos (más de 1 hora)
 */
router.get("/cleanup", async (req, res) => {
  try {
    const uploadsDir = path.join(__dirname, "../uploads");
    const files = await fs.readdir(uploadsDir);
    const now = Date.now();
    const maxAge = 60 * 60 * 1000; // 1 hora en millisegundos

    let deletedCount = 0;

    for (const file of files) {
      const filePath = path.join(uploadsDir, file);
      const stats = await fs.stat(filePath);

      if (now - stats.mtime.getTime() > maxAge) {
        await fs.remove(filePath);
        deletedCount++;
        console.log("🧹 Archivo limpiado:", file);
      }
    }

    res.json({
      message: `Limpieza completada. ${deletedCount} archivos eliminados.`,
      deletedCount: deletedCount,
    });
  } catch (error) {
    console.error("❌ Error en limpieza:", error);
    res.status(500).json({
      error: "Error en limpieza de archivos",
      message: error.message,
      code: "CLEANUP_ERROR",
    });
  }
});

module.exports = router;
