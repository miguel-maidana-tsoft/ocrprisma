import React, { useState, useCallback, useEffect } from "react";
import { Toaster, toast } from "react-hot-toast";
import {
  Scan,
  RefreshCw,
  CreditCard,
  CheckCircle,
  ArrowRight,
  Info,
} from "lucide-react";

import FileUpload, { FilePreview } from "./components/FileUpload";
import ProcessingSteps from "./components/ProcessingSteps";
import InvoiceDataDisplay from "./components/InvoiceDataDisplay";
import { invoiceService, ocrService } from "./services/api";

function App() {
  // Estados principales
  const [selectedFile, setSelectedFile] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(null);
  const [progress, setProgress] = useState({});
  const [processingError, setProcessingError] = useState(null);

  // Estados de datos
  const [invoiceData, setInvoiceData] = useState(null);
  const [validationResult, setValidationResult] = useState(null);
  const [supportedCompanies, setSupportedCompanies] = useState([]);

  // Estados de UI
  const [showDetails, setShowDetails] = useState(false);

  // Cargar empresas soportadas al inicio
  useEffect(() => {
    const loadSupportedCompanies = async () => {
      try {
        const result = await ocrService.getSupportedCompanies();
        setSupportedCompanies(result.companies || []);
      } catch (error) {
        console.error("Error cargando empresas:", error);
      }
    };

    loadSupportedCompanies();
  }, []);

  // Manejar selección de archivo
  const handleFileSelect = useCallback((file) => {
    setSelectedFile(file);
    setInvoiceData(null);
    setValidationResult(null);
    setProcessingError(null);
    setCurrentStep(null);
    setProgress({});

    toast.success(`Archivo "${file.name}" cargado correctamente`);
  }, []);

  // Manejar eliminación de archivo
  const handleFileRemove = useCallback(() => {
    setSelectedFile(null);
    setInvoiceData(null);
    setValidationResult(null);
    setProcessingError(null);
    setCurrentStep(null);
    setProgress({});
  }, []);

  // Procesar archivo con OCR
  const handleProcessFile = async () => {
    if (!selectedFile) {
      toast.error("Selecciona un archivo primero");
      return;
    }

    setProcessing(true);
    setProcessingError(null);
    setInvoiceData(null);
    setValidationResult(null);

    try {
      const result = await invoiceService.processInvoice(
        selectedFile,
        (progressData) => {
          setCurrentStep(progressData.step);
          setProgress((prev) => ({
            ...prev,
            [progressData.step]: progressData,
          }));
        }
      );

      setCurrentStep("complete");
      setInvoiceData(result.ocrResult.invoiceData);

      // Auto-validar datos extraídos
      if (result.ocrResult.invoiceData) {
        await handleValidateData(result.ocrResult.invoiceData);
      }

      toast.success("¡Procesamiento completado exitosamente!");
    } catch (error) {
      console.error("Error procesando archivo:", error);
      setProcessingError(error);
      toast.error(error.message || "Error procesando archivo");
    } finally {
      setProcessing(false);
    }
  };

  // Manejar cambios en datos de factura
  const handleDataChange = useCallback((newData) => {
    setInvoiceData(newData);
    setValidationResult(null);
  }, []);

  // Validar datos de factura
  const handleValidateData = async (data = invoiceData) => {
    if (!data) return;

    try {
      const result = await ocrService.validateInvoiceData(data);
      setValidationResult(result);

      if (result.valid) {
        toast.success("Datos validados correctamente");
      } else {
        toast.error(`Se encontraron ${result.errors.length} errores`);
      }
    } catch (error) {
      console.error("Error validando datos:", error);
      toast.error("Error validando datos");
    }
  };

  // Proceder al pago
  const handleProceedToPayment = async () => {
    if (!invoiceData) return;

    try {
      const paymentData = await invoiceService.preparePaymentData(invoiceData);

      if (paymentData.valid) {
        toast.success("Datos preparados para el pago");

        // Aquí integrarías con tu sistema de pagos
        console.log("Datos de pago:", paymentData.paymentData);

        // Mostrar modal de confirmación o redirigir
        alert(
          `Proceder al pago de $${paymentData.paymentData.monto} para ${paymentData.paymentData.empresa}`
        );
      }
    } catch (error) {
      console.error("Error preparando pago:", error);
      toast.error(error.message || "Error preparando datos de pago");
    }
  };

  // Resetear aplicación
  const handleReset = () => {
    setSelectedFile(null);
    setInvoiceData(null);
    setValidationResult(null);
    setProcessingError(null);
    setCurrentStep(null);
    setProgress({});
    setProcessing(false);
    toast.success("Aplicación reiniciada");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
          },
        }}
      />

      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Scan className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">OCR PRISMA</h1>
                <p className="text-sm text-gray-600">
                  Procesamiento Inteligente de Facturas
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <Info className="w-4 h-4" />
                <span className="text-sm">Empresas soportadas</span>
              </button>

              {(selectedFile || invoiceData) && (
                <button
                  onClick={handleReset}
                  className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Nuevo</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Empresas soportadas */}
      {showDetails && (
        <div className="bg-blue-50 border-b border-blue-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <h3 className="text-sm font-medium text-blue-900 mb-3">
              Empresas Soportadas ({supportedCompanies.length})
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 text-xs">
              {supportedCompanies.map((company, index) => (
                <div key={index} className="bg-white px-2 py-1 rounded border">
                  <span className="font-medium text-gray-900">
                    {company.name}
                  </span>
                  <span className="text-gray-500 ml-1">
                    ({company.category})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Columna izquierda - Upload y Procesamiento */}
          <div className="space-y-6">
            {/* Upload */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                1. Cargar Factura
              </h2>

              <FileUpload
                onFileSelect={handleFileSelect}
                disabled={processing}
                error={
                  processingError?.code === "UPLOAD_ERROR"
                    ? processingError.message
                    : null
                }
              />

              {selectedFile && (
                <FilePreview
                  file={selectedFile}
                  onRemove={handleFileRemove}
                  processing={processing}
                />
              )}

              {selectedFile && !processing && !invoiceData && (
                <div className="mt-4">
                  <button
                    onClick={handleProcessFile}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <Scan className="w-5 h-5" />
                    <span>Procesar con OCR</span>
                  </button>
                </div>
              )}
            </div>

            {/* Procesamiento */}
            {(processing || currentStep) && (
              <ProcessingSteps
                currentStep={currentStep}
                progress={progress}
                error={processingError}
              />
            )}
          </div>

          {/* Columna derecha - Datos y Acciones */}
          <div className="space-y-6">
            {/* Datos extraídos */}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                2. Revisar Datos
              </h2>

              <InvoiceDataDisplay
                invoiceData={invoiceData}
                onDataChange={handleDataChange}
                onValidate={handleValidateData}
                processing={processing}
                validationResult={validationResult}
              />
            </div>

            {/* Acciones */}
            {invoiceData && !processing && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  3. Continuar al Pago
                </h3>

                <div className="space-y-4">
                  {/* Validar datos */}
                  <button
                    onClick={() => handleValidateData()}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    <span>Validar Datos</span>
                  </button>

                  {/* Proceder al pago */}
                  <button
                    onClick={handleProceedToPayment}
                    disabled={!validationResult?.valid}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Proceder al Pago</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {!validationResult?.valid && validationResult?.errors && (
                    <p className="text-sm text-amber-600 text-center">
                      Corrige los errores antes de continuar al pago
                    </p>
                  )}
                </div>

                {/* Resumen */}
                {invoiceData && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">
                        Resumen del Pago
                      </h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Empresa:</span>
                          <span className="font-medium">
                            {invoiceData.empresa || "No detectado"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Monto:</span>
                          <span className="font-medium text-green-600">
                            ${invoiceData.monto || "0.00"}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Vencimiento:</span>
                          <span className="font-medium">
                            {invoiceData.vencimiento || "No detectado"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-gray-200 text-center text-gray-500">
          <p className="text-sm">
            OCR PRISMA - Desarrollado con Tesseract.js e IA para procesamiento
            automático de facturas
          </p>
          <p className="text-xs mt-2">
            Soporta imágenes JPG, PNG, GIF y archivos PDF hasta 50MB
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
