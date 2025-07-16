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
    <div className="prisma-container">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "var(--prisma-dark)",
            color: "var(--prisma-white)",
            fontFamily: "var(--font-secondary)",
            borderRadius: "12px",
            border: "1px solid var(--prisma-primary)",
          },
        }}
      />

      {/* Container principal */}
      <div className="max-w-7xl mx-auto">
        <div className="prisma-card">
          {/* Header PRISMA */}
          <header className="prisma-header">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="prisma-logo">
                <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <Scan className="w-7 h-7 text-white" />
                </div>
                <div className="mobile-text-center">
                  <h1 className="text-gradient-prisma">OCR PRISMA</h1>
                  <p className="text-white text-opacity-90 text-sm font-normal">
                    Procesamiento Inteligente de Facturas
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 mobile-stack">
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="btn-prisma btn-prisma-secondary text-sm"
                >
                  <Info className="w-4 h-4" />
                  <span className="hidden sm:inline">Empresas soportadas</span>
                </button>

                {(selectedFile || invoiceData) && (
                  <button
                    onClick={handleReset}
                    className="btn-prisma btn-prisma-secondary text-sm"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Nuevo</span>
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Empresas soportadas */}
          {showDetails && (
            <div className="bg-white border-b border-gray-100 mobile-px-4">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Empresas Soportadas ({supportedCompanies.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {supportedCompanies.map((company, index) => (
                    <div key={index} className="data-card p-3">
                      <span className="font-semibold text-gray-900 block">
                        {company.name}
                      </span>
                      <span className="text-xs text-gray-600 badge-info mt-1 inline-block">
                        {company.category}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          <main className="p-6 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Columna izquierda - Upload y Procesamiento */}
              <div className="space-y-6 animate-fade-in-up">
                {/* Upload */}
                <div className="data-card">
                  <h2 className="text-xl font-bold text-gradient-prisma mb-6">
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
                    <div className="mt-6">
                      <button
                        onClick={handleProcessFile}
                        className="btn-prisma btn-prisma-primary w-full"
                      >
                        <Scan className="w-5 h-5" />
                        <span>Procesar con OCR</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Procesamiento */}
                {(processing || currentStep) && (
                  <div className="animate-scale-in">
                    <ProcessingSteps
                      currentStep={currentStep}
                      progress={progress}
                      error={processingError}
                    />
                  </div>
                )}
              </div>

              {/* Columna derecha - Datos y Acciones */}
              <div className="space-y-6 animate-slide-in-right">
                {/* Datos extraídos */}
                <div>
                  <h2 className="text-xl font-bold text-gradient-prisma mb-6">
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
                  <div className="data-card animate-scale-in">
                    <h3 className="text-xl font-bold text-gradient-prisma mb-6">
                      3. Continuar al Pago
                    </h3>

                    <div className="space-y-4">
                      {/* Validar datos */}
                      <button
                        onClick={() => handleValidateData()}
                        className="btn-prisma btn-prisma-secondary w-full"
                      >
                        <CheckCircle className="w-5 h-5" />
                        <span>Validar Datos</span>
                      </button>

                      {/* Proceder al pago */}
                      <button
                        onClick={handleProceedToPayment}
                        disabled={!validationResult?.valid}
                        className="btn-prisma btn-prisma-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <CreditCard className="w-5 h-5" />
                        <span>Proceder al Pago</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      {!validationResult?.valid && validationResult?.errors && (
                        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <p className="text-sm text-yellow-800 text-center font-medium">
                            Corrige los errores antes de continuar al pago
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Resumen */}
                    {invoiceData && (
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                          <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <CreditCard className="w-5 h-5 text-blue-600" />
                            Resumen del Pago
                          </h4>
                          <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-white border-opacity-50">
                              <span className="text-gray-600 font-medium">Empresa:</span>
                              <span className="font-bold text-gray-900">
                                {invoiceData.empresa || "No detectado"}
                              </span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white border-opacity-50">
                              <span className="text-gray-600 font-medium">Monto:</span>
                              <span className="font-bold text-2xl text-green-600">
                                ${invoiceData.monto || "0.00"}
                              </span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                              <span className="text-gray-600 font-medium">Vencimiento:</span>
                              <span className="font-bold text-gray-900">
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

            {/* Footer PRISMA */}
            <footer className="mt-12 pt-8 border-t border-gray-200 text-center">
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <Scan className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-bold text-gradient-prisma text-lg">PRISMA</span>
                </div>
                <p className="text-gray-600 font-medium">
                  Desarrollado con Tesseract.js e IA para procesamiento automático de facturas
                </p>
                <p className="text-sm text-gray-500">
                  Soporta imágenes JPG, PNG, GIF y archivos PDF hasta 50MB
                </p>
                <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                  <span>Powered by</span>
                  <span className="font-semibold text-gradient-prisma">PRISMA MEDIOS DE PAGO</span>
                </div>
              </div>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
