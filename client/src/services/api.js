import axios from "axios";

// Configuración base de axios
const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5002/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60 segundos para OCR
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para requests
api.interceptors.request.use(
  (config) => {
    console.log("🚀 API Request:", config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error("❌ Request Error:", error);
    return Promise.reject(error);
  }
);

// Interceptor para responses
api.interceptors.response.use(
  (response) => {
    console.log("✅ API Response:", response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error(
      "❌ Response Error:",
      error.response?.status,
      error.response?.data
    );
    return Promise.reject(error);
  }
);

// Servicio de OCR
export const ocrService = {
  /**
   * Subir archivo para procesamiento
   */
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  },

  /**
   * Procesar archivo con OCR
   */
  processFile: async (fileId, extractFields = true) => {
    const response = await api.post("/ocr/process", {
      fileId,
      extractFields,
    });

    return response.data;
  },

  /**
   * Validar datos de factura
   */
  validateInvoiceData: async (data) => {
    const response = await api.post("/ocr/validate", data);
    return response.data;
  },

  /**
   * Obtener empresas soportadas
   */
  getSupportedCompanies: async () => {
    const response = await api.get("/ocr/companies");
    return response.data;
  },

  /**
   * Eliminar archivo temporal
   */
  deleteFile: async (fileId) => {
    const response = await api.delete(`/upload/${fileId}`);
    return response.data;
  },

  /**
   * Verificar salud del servidor
   */
  healthCheck: async () => {
    const response = await api.get("/health");
    return response.data;
  },
};

// Servicio completo de procesamiento de facturas
export const invoiceService = {
  /**
   * Proceso completo: subir y procesar archivo
   */
  processInvoice: async (file, onProgress = () => {}) => {
    try {
      onProgress({
        step: "upload",
        progress: 0,
        message: "Subiendo archivo...",
      });

      // 1. Subir archivo
      const uploadResult = await ocrService.uploadFile(file);
      const fileId = uploadResult.file.id;

      onProgress({
        step: "upload",
        progress: 100,
        message: "Archivo subido exitosamente",
      });
      onProgress({
        step: "ocr",
        progress: 0,
        message: "Procesando con OCR...",
      });

      // 2. Procesar con OCR
      const ocrResult = await ocrService.processFile(fileId, true);

      onProgress({ step: "ocr", progress: 100, message: "OCR completado" });
      onProgress({
        step: "extraction",
        progress: 100,
        message: "Datos extraídos",
      });

      return {
        success: true,
        data: ocrResult.data, // Los datos extraídos del OCR
        fileId,
        uploadResult,
        ocrResult,
      };
    } catch (error) {
      console.error("Error en procesamiento de factura:", error);

      const errorMessage =
        error.response?.data?.error || error.message || "Error desconocido";
      const errorCode = error.response?.data?.code || "UNKNOWN_ERROR";

      throw {
        message: errorMessage,
        code: errorCode,
        status: error.response?.status,
        originalError: error,
      };
    }
  },

  /**
   * Validar y preparar datos para pago
   */
  preparePaymentData: async (invoiceData) => {
    try {
      const validation = await ocrService.validateInvoiceData(invoiceData);

      if (!validation.valid) {
        throw {
          message: "Datos de factura inválidos",
          code: "VALIDATION_ERROR",
          errors: validation.errors,
          warnings: validation.warnings,
        };
      }

      return {
        valid: true,
        paymentData: validation.data,
        warnings: validation.warnings,
      };
    } catch (error) {
      console.error("Error preparando datos de pago:", error);
      throw error;
    }
  },

  /**
   * Validar datos de factura extraídos
   */
  validateInvoiceData: async (invoiceData) => {
    try {
      return await ocrService.validateInvoiceData(invoiceData);
    } catch (error) {
      console.error("Error validando datos de factura:", error);
      return {
        valid: false,
        errors: [{ field: 'general', message: 'Error en validación' }],
        warnings: []
      };
    }
  },
};

// Utilidades
export const fileUtils = {
  /**
   * Validar archivo antes de subir
   */
  validateFile: (file) => {
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "application/pdf",
    ];
    const maxSize = 50 * 1024 * 1024; // 50MB

    if (!allowedTypes.includes(file.type)) {
      throw new Error(
        "Tipo de archivo no soportado. Solo se permiten imágenes (JPEG, PNG, GIF) y PDF."
      );
    }

    if (file.size > maxSize) {
      throw new Error("El archivo es demasiado grande. Máximo 50MB.");
    }

    return true;
  },

  /**
   * Formatear tamaño de archivo
   */
  formatFileSize: (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  },

  /**
   * Obtener tipo de archivo para mostrar
   */
  getFileTypeDisplay: (file) => {
    if (file.type.startsWith("image/")) {
      return "Imagen";
    } else if (file.type === "application/pdf") {
      return "PDF";
    }
    return "Archivo";
  },
};

export default api;
