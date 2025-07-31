import React, { useState, useEffect } from "react";
import { ocrService } from "../services/api";

const OCREnhanced = () => {
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [empresas, setEmpresas] = useState([]);
  const [estadisticas, setEstadisticas] = useState(null);
  const [error, setError] = useState(null);

  // Cargar empresas disponibles al montar el componente
  useEffect(() => {
    loadEmpresas();
    loadEstadisticas();
  }, []);

  const loadEmpresas = async () => {
    try {
      const response = await ocrService.getEmpresas();
      setEmpresas(response.data.empresas);
    } catch (error) {
      console.error("Error cargando empresas:", error);
    }
  };

  const loadEstadisticas = async () => {
    try {
      const response = await ocrService.getEstadisticas();
      setEstadisticas(response.data);
    } catch (error) {
      console.error("Error cargando estadísticas:", error);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setResultado(null);
    setError(null);
  };

  const handleProcessEnhanced = async () => {
    if (!file) {
      setError("Por favor seleccione un archivo");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const response = await ocrService.processImageEnhanced(file);
      setResultado(response.data);
    } catch (error) {
      setError(error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const getConfianzaColor = (confianza) => {
    if (confianza >= 80) return "text-green-600";
    if (confianza >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getConfianzaBg = (confianza) => {
    if (confianza >= 80) return "bg-green-100 border-green-300";
    if (confianza >= 60) return "bg-yellow-100 border-yellow-300";
    return "bg-red-100 border-red-300";
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          🧠 OCR Enhanced con Base de Datos
        </h1>
        <p className="text-gray-600 mb-6">
          Procesamiento inteligente de facturas con identificación automática de
          empresas
        </p>

        {/* Panel de Estadísticas */}
        {estadisticas && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-blue-800 mb-2">
              📊 Estado del Sistema
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {estadisticas.empresaService.totalEmpresas}
                </div>
                <div className="text-sm text-blue-700">Empresas Cargadas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {estadisticas.empresaService.empresasConCuit}
                </div>
                <div className="text-sm text-green-700">Con CUIT</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {estadisticas.empresaService.empresasConCodigo}
                </div>
                <div className="text-sm text-purple-700">Con Código</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600">
                  {estadisticas.ocrEnhanced.version}
                </div>
                <div className="text-sm text-indigo-700">Versión</div>
              </div>
            </div>
          </div>
        )}

        {/* Empresas Disponibles */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            🏢 Empresas en Base de Datos
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-40 overflow-y-auto">
            {empresas.map((empresa, index) => (
              <div
                key={empresa.id}
                className="bg-white border border-gray-300 rounded p-2 text-sm"
              >
                <div className="font-semibold text-gray-800">
                  {empresa.nombre}
                </div>
                <div className="text-gray-600">
                  CUIT: {empresa.cuit || "N/A"}
                </div>
                <div className="text-gray-600">
                  Código: {empresa.codigo || "N/A"}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Subida de Archivo */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={handleFileChange}
            className="hidden"
            id="file-upload"
            disabled={isProcessing}
          />
          <label
            htmlFor="file-upload"
            className="cursor-pointer flex flex-col items-center"
          >
            <div className="text-4xl mb-2">📄</div>
            <div className="text-lg font-medium text-gray-700">
              {file ? file.name : "Seleccionar archivo"}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Imagen o PDF de factura
            </div>
          </label>
        </div>

        {/* Botón de Procesamiento */}
        <div className="flex justify-center mt-6">
          <button
            onClick={handleProcessEnhanced}
            disabled={!file || isProcessing}
            className={`px-8 py-3 rounded-lg font-medium text-white transition-all duration-200 ${
              !file || isProcessing
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 transform hover:scale-105"
            }`}
          >
            {isProcessing ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Procesando con IA...
              </div>
            ) : (
              "🧠 Procesar con OCR Enhanced"
            )}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mt-4">
            <strong>Error:</strong> {error}
          </div>
        )}
      </div>

      {/* Resultados */}
      {resultado && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            📋 Resultados del Análisis
          </h2>

          {/* Información del Archivo */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              📁 Información del Archivo
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <span className="text-gray-600">Nombre:</span>
                <div className="font-medium">{resultado.archivo.nombre}</div>
              </div>
              <div>
                <span className="text-gray-600">Tamaño:</span>
                <div className="font-medium">
                  {(resultado.archivo.tamaño / 1024 / 1024).toFixed(2)} MB
                </div>
              </div>
              <div>
                <span className="text-gray-600">Tiempo:</span>
                <div className="font-medium">
                  {resultado.procesamiento.tiempo}ms
                </div>
              </div>
            </div>
          </div>

          {/* Empresa Detectada */}
          {resultado.empresa && (
            <div
              className={`border rounded-lg p-4 mb-6 ${
                resultado.empresa.nombre
                  ? "bg-blue-50 border-blue-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              <h3
                className={`text-lg font-semibold mb-2 ${
                  resultado.empresa.nombre ? "text-blue-800" : "text-red-800"
                }`}
              >
                {resultado.empresa.nombre
                  ? "🏢 Empresa Identificada"
                  : "⚠️ Empresa No Encontrada"}
              </h3>

              {resultado.empresa.nombre ? (
                // Empresa encontrada en BD
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-blue-600">Nombre:</span>
                    <div className="font-bold text-xl text-blue-800">
                      {resultado.empresa.nombre}
                    </div>
                  </div>
                  <div>
                    <span className="text-blue-600">CUIT:</span>
                    <div className="font-medium">
                      {resultado.empresa.cuit || "N/A"}
                    </div>
                  </div>
                  <div>
                    <span className="text-blue-600">Código:</span>
                    <div className="font-medium">
                      {resultado.empresa.codigo || "N/A"}
                    </div>
                  </div>
                  <div>
                    <span className="text-blue-600">Método de Detección:</span>
                    <div className="font-medium capitalize">
                      {resultado.empresa.estrategia}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-blue-600">
                      Confianza de Identificación:
                    </span>
                    <div
                      className={`font-bold text-lg ${getConfianzaColor(
                        resultado.empresa.confianza
                      )}`}
                    >
                      {resultado.empresa.confianza}%
                    </div>
                  </div>
                </div>
              ) : (
                // Empresa no encontrada en BD
                <div className="space-y-3">
                  <div>
                    <span className="text-red-600">
                      Empresa detectada en la factura:
                    </span>
                    <div className="font-bold text-lg text-red-800">
                      {resultado.empresa.empresa_detectada_ocr ||
                        "No identificada"}
                    </div>
                  </div>
                  <div className="bg-red-100 border border-red-300 rounded p-3">
                    <div className="text-red-800 font-medium">
                      {resultado.empresa.mensaje ||
                        "Esta empresa no está registrada en nuestra base de datos."}
                    </div>
                  </div>
                  <div className="text-sm text-red-600">
                    💡 <strong>Sugerencia:</strong> Contacte al administrador
                    para agregar esta empresa a la base de datos.
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Datos de la Factura */}
          <div
            className={`border rounded-lg p-4 mb-6 ${getConfianzaBg(
              resultado.factura.confidence
            )}`}
          >
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              📊 Datos Extraídos
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-gray-600">Empresa:</span>
                <div className="font-medium">
                  {resultado.factura.empresa || "No detectada"}
                </div>
              </div>
              <div>
                <span className="text-gray-600">Código de Pago:</span>
                <div className="font-medium">
                  {resultado.factura.codigo_pago || "No encontrado"}
                </div>
                {resultado.factura.codigo_pago_refinado && (
                  <div className="text-xs text-green-600">
                    ✨ Refinado con IA
                  </div>
                )}
              </div>
              <div>
                <span className="text-gray-600">Monto:</span>
                <div className="font-medium">
                  {resultado.factura.monto || "No encontrado"}
                </div>
              </div>
              <div>
                <span className="text-gray-600">Vencimiento:</span>
                <div className="font-medium">
                  {resultado.factura.vencimiento || "No encontrado"}
                </div>
              </div>
            </div>

            {/* Validación del Código */}
            {resultado.factura.codigo_pago_validacion && (
              <div className="mt-4 p-3 bg-white rounded border">
                <div className="text-sm font-medium text-gray-700">
                  Validación del Código:
                </div>
                <div
                  className={`text-sm ${
                    resultado.factura.codigo_pago_validacion.valido
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {resultado.factura.codigo_pago_validacion.valido
                    ? "✅"
                    : "❌"}{" "}
                  {resultado.factura.codigo_pago_validacion.razon}
                </div>
              </div>
            )}

            {/* Confianza General */}
            <div className="mt-4 text-center">
              <span className="text-gray-600">Confianza General:</span>
              <div
                className={`text-2xl font-bold ${getConfianzaColor(
                  resultado.factura.confidence
                )}`}
              >
                {resultado.factura.confidence}%
              </div>
            </div>
          </div>

          {/* Detalles de Procesamiento */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              🔧 Detalles del Procesamiento
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Confianza OCR:</span>
                <div className="font-medium">
                  {resultado.procesamiento.confianza_ocr}%
                </div>
              </div>
              <div>
                <span className="text-gray-600">Confianza Final:</span>
                <div className="font-medium">
                  {resultado.procesamiento.confianza_final}%
                </div>
              </div>
              <div>
                <span className="text-gray-600">Versión:</span>
                <div className="font-medium">
                  {resultado.procesamiento.version}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OCREnhanced;
