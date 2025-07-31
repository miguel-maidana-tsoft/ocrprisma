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
   * Subir archivo para procesamiento (versión original)
   */
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post("/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error subiendo archivo"
      );
    }
  },

  /**
   * Procesar imagen con OCR Enhanced (nueva funcionalidad)
   */
  processImageEnhanced: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      console.log("🚀 Procesando con OCR Enhanced...");
      const response = await api.post("/ocr-enhanced/process", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 120000, // 2 minutos para procesamiento enhanced
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Error procesando archivo con OCR Enhanced"
      );
    }
  },

  /**
   * Obtener lista de empresas disponibles
   */
  getEmpresas: async () => {
    try {
      const response = await api.get("/ocr-enhanced/empresas");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error obteniendo empresas"
      );
    }
  },

  /**
   * Buscar empresa por criterios
   */
  buscarEmpresa: async (criterios) => {
    try {
      const response = await api.post(
        "/ocr-enhanced/buscar-empresa",
        criterios
      );
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error buscando empresa"
      );
    }
  },

  /**
   * Validar ID de cliente
   */
  validarId: async (empresaId, idCliente) => {
    try {
      const response = await api.post("/ocr-enhanced/validar-id", {
        empresaId,
        idCliente,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Error validando ID");
    }
  },

  /**
   * Obtener estadísticas del servicio
   */
  getEstadisticas: async () => {
    try {
      const response = await api.get("/ocr-enhanced/estadisticas");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error obteniendo estadísticas"
      );
    }
  },

  /**
   * Verificar salud del servicio Enhanced
   */
  healthCheckEnhanced: async () => {
    try {
      const response = await api.get("/ocr-enhanced/health");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error verificando salud del servicio"
      );
    }
  },

  /**
   * Procesar archivo con OCR (versión original)
   */
  processFile: async (fileId, extractFields = true) => {
    try {
      const response = await api.post("/ocr/process", {
        fileId,
        extractFields,
      });
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error procesando archivo"
      );
    }
  },

  /**
   * Validar datos de factura
   */
  validateInvoiceData: async (data) => {
    try {
      const response = await api.post("/ocr/validate", data);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Error validando datos");
    }
  },

  /**
   * Obtener empresas soportadas (versión original)
   */
  getSupportedCompanies: async () => {
    try {
      const response = await api.get("/ocr/companies");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error obteniendo empresas soportadas"
      );
    }
  },

  /**
   * Eliminar archivo temporal
   */
  deleteFile: async (fileId) => {
    try {
      const response = await api.delete(`/upload/${fileId}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error eliminando archivo"
      );
    }
  },
};

// Servicio de pagos
export const paymentService = {
  /**
   * Procesar pago de servicios
   */
  processPayment: async (paymentData) => {
    try {
      const response = await api.post("/payments/process", paymentData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Error procesando pago");
    }
  },

  /**
   * Obtener historial de pagos
   */
  getPaymentHistory: async () => {
    try {
      const response = await api.get("/payments/history");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error obteniendo historial"
      );
    }
  },

  /**
   * Verificar estado de pago
   */
  checkPaymentStatus: async (paymentId) => {
    try {
      const response = await api.get(`/payments/status/${paymentId}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error verificando estado de pago"
      );
    }
  },
};

// Servicio de servicios públicos
export const servicesService = {
  /**
   * Obtener servicios disponibles
   */
  getAvailableServices: async () => {
    try {
      const response = await api.get("/services");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error obteniendo servicios"
      );
    }
  },

  /**
   * Obtener detalles de un servicio
   */
  getServiceDetails: async (serviceId) => {
    try {
      const response = await api.get(`/services/${serviceId}`);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message ||
          "Error obteniendo detalles del servicio"
      );
    }
  },
};

// Verificaciones de salud
export const healthService = {
  /**
   * Verificar salud general del API
   */
  checkHealth: async () => {
    try {
      const response = await api.get("/health");
      return response.data;
    } catch (error) {
      throw new Error("Error verificando salud del servicio");
    }
  },
};

// Servicio de utilidades de archivo
export const fileUtils = {
  /**
   * Verificar tamaño de archivo
   */
  checkFileSize: (file, maxSizeMB = 50) => {
    const maxSize = maxSizeMB * 1024 * 1024; // Convert to bytes
    return file.size <= maxSize;
  },

  /**
   * Verificar tipo de archivo
   */
  checkFileType: (
    file,
    allowedTypes = ["image/jpeg", "image/png", "image/gif", "application/pdf"]
  ) => {
    return allowedTypes.includes(file.type);
  },

  /**
   * Validar archivo completo (tamaño y tipo)
   */
  validateFile: (file, maxSizeMB = 50) => {
    // Verificar tipo
    if (!fileUtils.checkFileType(file)) {
      throw new Error(
        "Tipo de archivo no soportado. Solo se permiten imágenes JPG, PNG, GIF y archivos PDF."
      );
    }

    // Verificar tamaño
    if (!fileUtils.checkFileSize(file, maxSizeMB)) {
      throw new Error(
        `El archivo es demasiado grande. Tamaño máximo: ${maxSizeMB}MB`
      );
    }

    return true;
  },

  /**
   * Obtener información del archivo
   */
  getFileInfo: (file) => {
    return {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      sizeMB: (file.size / 1024 / 1024).toFixed(2),
    };
  },
};

// Servicio de facturas
export const invoiceService = {
  /**
   * Procesar factura completa
   */
  processInvoice: async (file) => {
    try {
      // Primero subir el archivo
      const uploadResult = await ocrService.uploadFile(file);
      // Luego procesarlo
      const processResult = await ocrService.processFile(uploadResult.fileId);
      return processResult;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error procesando factura"
      );
    }
  },

  /**
   * Validar datos de factura extraídos
   */
  validateInvoiceData: async (data) => {
    try {
      const response = await api.post("/ocr/validate", data);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Error validando datos de factura"
      );
    }
  },
};

export default api;
