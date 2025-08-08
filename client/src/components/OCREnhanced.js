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
          🎯 POC - Formato Cliente Final
        </h1>
        <p className="text-gray-600 mb-6">
          Extracción de datos en el formato exacto solicitado por el cliente:
          id_cliente, sigla_empresa, nombre_empresa, monto_pagar,
          fecha_vencimiento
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
            📋 Datos Extraídos - Formato Cliente POC
          </h2>

          {/* Datos del Cliente - Formato Simple */}
          <div className="border-2 border-green-300 rounded-lg p-6 mb-6 bg-green-50">
            <h3 className="text-xl font-bold text-green-800 mb-4 flex items-center">
              ✅ Datos Para el Cliente (POC)
            </h3>

            <div className="bg-gray-800 text-green-300 p-4 rounded-lg font-mono text-sm overflow-x-auto">
              <pre>{JSON.stringify(resultado, null, 2)}</pre>
            </div>
          </div>

          {/* Datos Formateados para Vista */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-bold text-blue-800 mb-2 flex items-center">
                🏢 ID Cliente
              </h4>
              <div className="text-2xl font-bold text-blue-900">
                {resultado.id_cliente || "No detectado"}
              </div>
            </div>

            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-bold text-purple-800 mb-2 flex items-center">
                🏷️ Sigla Empresa
              </h4>
              <div className="text-2xl font-bold text-purple-900">
                {resultado.sigla_empresa || "No detectada"}
              </div>
            </div>

            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
              <h4 className="font-bold text-indigo-800 mb-2 flex items-center">
                🏢 Nombre Empresa
              </h4>
              <div className="text-xl font-bold text-indigo-900">
                {resultado.nombre_empresa || "No detectada"}
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-bold text-green-800 mb-2 flex items-center">
                � Monto a Pagar
              </h4>
              <div className="text-2xl font-bold text-green-900">
                $ {resultado.monto_pagar || "No detectado"}
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 md:col-span-2">
              <h4 className="font-bold text-red-800 mb-2 flex items-center">
                📅 Fecha de Vencimiento
              </h4>
              <div className="text-xl font-bold text-red-900">
                {resultado.fecha_vencimiento || "No detectada"}
              </div>
            </div>
          </div>

          {/* Información de Validación */}
          <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              ✨ Estado de la Extracción
            </h3>
            <div className="flex items-center space-x-4">
              <div
                className={`px-3 py-1 rounded-full text-sm font-bold ${
                  resultado.id_cliente &&
                  resultado.nombre_empresa &&
                  resultado.monto_pagar &&
                  resultado.fecha_vencimiento
                    ? "bg-green-200 text-green-800"
                    : "bg-yellow-200 text-yellow-800"
                }`}
              >
                {resultado.id_cliente &&
                resultado.nombre_empresa &&
                resultado.monto_pagar &&
                resultado.fecha_vencimiento
                  ? "✅ Todos los campos extraídos"
                  : "⚠️ Extracción parcial"}
              </div>
            </div>
          </div>

          {/* Instrucciones para el Cliente */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-blue-800 mb-2">
              � Instrucciones POC
            </h3>
            <div className="text-blue-700">
              <p className="mb-2">
                ✅ <strong>Formato Listo:</strong> Los datos están en el formato
                exacto solicitado por el cliente.
              </p>
              <p className="mb-2">
                🔧 <strong>Integración:</strong> Este JSON puede ser consumido
                directamente por la aplicación del cliente.
              </p>
              <p>
                📊 <strong>Campos:</strong> id_cliente, sigla_empresa,
                nombre_empresa, monto_pagar, fecha_vencimiento
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OCREnhanced;
