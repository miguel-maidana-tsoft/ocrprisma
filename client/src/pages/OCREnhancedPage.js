import React, { useState, useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import { Scan, CheckCircle, ArrowRight, ArrowLeft, Info } from "lucide-react";

import FileUpload, { FilePreview } from "../components/FileUpload";
import ProcessingSteps from "../components/ProcessingSteps";
import InvoiceDataDisplay from "../components/InvoiceDataDisplay";
import Layout from "../components/shared/Layout";
import { useAuth } from "../context/AuthContext";
import { usePayment } from "../context/PaymentContext";
import { ocrService, invoiceService } from "../services/api";

const OCREnhancedPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { currentService, completeOCR, startPaymentFlow } = usePayment();

  // Get service from context or location state, or null for direct OCR access
  const service = currentService || location.state?.service || null;

  // Estados principales
  const [selectedFile, setSelectedFile] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(null);
  const [progress, setProgress] = useState({});
  const [processingError, setProcessingError] = useState(null);

  // Estados de datos
  const [invoiceData, setInvoiceData] = useState(null);
  const [validationResult, setValidationResult] = useState(null);

  // Debug: Log state changes
  useEffect(() => {
    console.log("📋 InvoiceData changed:", invoiceData);
  }, [invoiceData]);

  useEffect(() => {
    console.log("✅ ValidationResult changed:", validationResult);
  }, [validationResult]);

  // Función de simulación de progreso
  const simulateProgress = (step, duration) => {
    return new Promise((resolve) => {
      setCurrentStep(step);
      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += Math.random() * 15;
        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(interval);
          setProgress((prev) => ({ ...prev, [step]: 100 }));
          resolve();
        } else {
          setProgress((prev) => ({ ...prev, [step]: currentProgress }));
        }
      }, duration / 10);
    });
  };

  // Procesar archivo con OCR Enhanced
  const handleProcessFile = useCallback(async () => {
    if (!selectedFile) return;

    setProcessing(true);
    setProcessingError(null);
    setInvoiceData(null);
    setValidationResult(null);

    try {
      // Paso 1: Subir archivo
      console.log("🚀 Starting upload step");
      await simulateProgress("upload", 1500);

      // Paso 2: Procesamiento OCR
      console.log("🔍 Starting OCR Enhanced step");
      await simulateProgress("ocr", 3000);

      // Paso 3: Extracción de datos
      console.log("⚡ Starting enhanced extraction step");
      await simulateProgress("extraction", 1500);

      // 🔥 USAR OCR ENHANCED
      const result = await ocrService.processImageEnhanced(selectedFile);

      console.log("🔍 API Response Enhanced:", result);
      console.log("📊 OCR Enhanced Result:", result.data);

      // Extraer datos del OCR Enhanced
      let invoiceDataToUse = null;
      if (result.data?.factura) {
        console.log("📊 Datos extraídos con Enhanced:", result.data.factura);
        const ocrData = result.data.factura;
        const empresaData = result.data.empresa;

        invoiceDataToUse = {
          // Datos principales extraídos por OCR Enhanced
          empresa: ocrData.empresa,
          codigo_pago: ocrData.codigo_pago,
          monto: ocrData.monto,
          vencimiento: ocrData.vencimiento,

          // Datos adicionales de la empresa (FIID, CUIT, etc.)
          empresa_fiid: empresaData?.codigo || null, // 🔑 FIID para PRISMA
          empresa_cuit: empresaData?.cuit || null,
          empresa_encontrada: empresaData?.encontrada !== false,
          empresa_mensaje: empresaData?.mensaje || null,

          // Datos adicionales para el contexto de pago
          customerNumber: ocrData.codigo_pago,
          dueDate: ocrData.vencimiento,
          period: "Período detectado automáticamente",
          barcode: "Detectado por OCR Enhanced",
          confidence: ocrData.confidence || 90,

          // Metadatos del procesamiento
          procesamiento_tiempo: result.data.procesamiento?.tiempo,
          procesamiento_version: result.data.procesamiento?.version,

          // Asegurar que el monto sea numérico para cálculos
          numericAmount: parseFloat(
            (ocrData.monto || "0").replace(/[^0-9.,]/g, "").replace(",", ".")
          ),
        };

        console.log("📊 Created invoice data with Enhanced:", invoiceDataToUse);
      } else {
        console.log("❌ No OCR Enhanced data received from API");
        throw new Error(
          "No se pudieron extraer datos de la factura con OCR Enhanced"
        );
      }

      setInvoiceData(invoiceDataToUse);

      // Paso 4: Completado
      console.log("✅ Setting complete step");
      setCurrentStep("complete");

      // Validar automáticamente
      if (invoiceDataToUse) {
        console.log("🔍 About to validate data:", invoiceDataToUse);
        const validation = await invoiceService.validateInvoiceData(
          invoiceDataToUse
        );
        console.log("✅ Validation Result:", validation);
        setValidationResult(validation);
      }

      // Si hay una empresa que no está en BD, mostrar mensaje específico
      if (invoiceDataToUse.empresa_encontrada === false) {
        toast.error(`⚠️ ${invoiceDataToUse.empresa_mensaje}`);
      } else {
        toast.success("¡Factura procesada exitosamente con IA!");
      }
    } catch (error) {
      console.error("Error procesando archivo:", error);
      setProcessingError(error.message || "Error procesando el archivo");
      toast.error("Error procesando la factura");
    } finally {
      setProcessing(false);
    }
  }, [selectedFile]);

  // Manejar validación manual
  const handleValidate = useCallback(async () => {
    if (!invoiceData) return;

    try {
      const validation = await invoiceService.validateInvoiceData(invoiceData);
      setValidationResult(validation);
      toast.success("Validación completada");
    } catch (error) {
      toast.error("Error en la validación");
    }
  }, [invoiceData]);

  // Continuar con el pago
  const handleContinue = useCallback(() => {
    if (!invoiceData) return;

    // Verificar si la empresa está en BD
    if (invoiceData.empresa_encontrada === false) {
      toast.error(
        "No se puede continuar con el pago. La empresa no está registrada en nuestra base de datos."
      );
      return;
    }

    console.log("🚀 Continuando con pago para:", invoiceData);

    try {
      // Completar el OCR en el contexto
      completeOCR(invoiceData);

      // Crear o usar el servicio para el flujo de pago
      let serviceToUse = service;

      if (!serviceToUse && invoiceData.empresa) {
        // Crear un servicio temporal basado en los datos OCR
        serviceToUse = {
          id: `ocr-enhanced-${Date.now()}`,
          name: invoiceData.empresa,
          icon: "⚡",
          color: "bg-blue-500",
          description: `Factura de ${invoiceData.empresa}`,
          amount: `$${invoiceData.monto}`,
          numericAmount: invoiceData.numericAmount,
          status: "detected",
          // Datos adicionales del Enhanced
          empresa_fiid: invoiceData.empresa_fiid,
          empresa_cuit: invoiceData.empresa_cuit,
        };

        // Iniciar el flujo de pago con el servicio detectado
        startPaymentFlow(serviceToUse);
      }

      // Asegurar que todos los datos necesarios estén presentes
      const ocrDataForContext = {
        ...invoiceData,
        amount: invoiceData.numericAmount,
        customerNumber: invoiceData.customerNumber || invoiceData.codigo_pago,
        dueDate: invoiceData.dueDate || invoiceData.vencimiento,
      };

      console.log("📊 OCR data prepared for payment:", ocrDataForContext);

      // Navegar a confirmación de pago
      navigate("/payment-confirm", {
        state: {
          service: serviceToUse,
          ocrData: ocrDataForContext,
          fromOCR: true,
          enhanced: true, // Flag para indicar que viene del Enhanced
        },
      });
    } catch (error) {
      console.error("Error iniciando flujo de pago:", error);
      toast.error("Error al continuar con el pago");
    }
  }, [invoiceData, service, navigate, completeOCR, startPaymentFlow]);

  const handleBack = () => {
    navigate(-1);
  };

  const handleFileSelect = useCallback((file) => {
    console.log("📎 File selected:", file);
    setSelectedFile(file);
    setInvoiceData(null);
    setValidationResult(null);
    setProcessingError(null);
    setCurrentStep(null);
    setProgress({});
  }, []);

  const handleDataChange = useCallback((updatedData) => {
    console.log("📝 Data changed:", updatedData);
    setInvoiceData(updatedData);
  }, []);

  return (
    <Layout user={user}>
      <Toaster position="top-right" />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleBack}
                  className="btn-prisma btn-prisma-secondary flex items-center space-x-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver</span>
                </button>
                <div>
                  <h1 className="text-3xl font-bold text-gradient-prisma">
                    Escanear Factura con IA
                  </h1>
                  <p className="text-gray-600 mt-1">
                    Procesamiento inteligente con detección automática de
                    empresas
                  </p>
                </div>
              </div>

              {service && (
                <div className="text-right">
                  <div className="text-sm text-gray-500">Procesando para:</div>
                  <div className="font-semibold text-gray-900">
                    {service.name}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Columna izquierda - Upload y procesamiento */}
            <div className="space-y-6">
              {/* Upload de archivo */}
              <div className="card-prisma">
                <div className="prisma-header">
                  <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                    <Scan className="w-6 h-6" />
                    Subir Factura
                  </h3>
                  <p className="text-blue-100">
                    Selecciona una imagen o PDF de tu factura
                  </p>
                </div>

                <div className="p-6">
                  <FileUpload
                    onFileSelect={handleFileSelect}
                    disabled={processing}
                  />

                  {selectedFile && (
                    <div className="mt-6">
                      <FilePreview file={selectedFile} />
                    </div>
                  )}

                  {selectedFile && !processing && !invoiceData && (
                    <div className="mt-6 flex justify-center">
                      <button
                        onClick={handleProcessFile}
                        className="btn-prisma btn-prisma-primary text-lg"
                      >
                        <Scan className="w-5 h-5 mr-2" />
                        Procesar con IA
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Pasos de procesamiento */}
              {(processing || currentStep) && (
                <ProcessingSteps
                  currentStep={currentStep}
                  progress={progress}
                  error={processingError}
                />
              )}
            </div>

            {/* Columna derecha - Resultados */}
            <div className="space-y-6">
              {/* Datos extraídos */}
              <InvoiceDataDisplay
                invoiceData={invoiceData}
                onDataChange={handleDataChange}
                onValidate={handleValidate}
                processing={processing}
                validationResult={validationResult}
                showDetails={true}
              />

              {/* Acciones */}
              {invoiceData && !processing && (
                <div className="card-prisma">
                  <div className="p-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <button
                        onClick={handleValidate}
                        className="btn-prisma btn-prisma-secondary flex-1"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Validar Datos
                      </button>

                      <button
                        onClick={handleContinue}
                        disabled={invoiceData.empresa_encontrada === false}
                        className="btn-prisma btn-prisma-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ArrowRight className="w-4 h-4 mr-2" />
                        {invoiceData.empresa_encontrada === false
                          ? "Empresa No Registrada"
                          : "Continuar Pago"}
                      </button>
                    </div>

                    {invoiceData.empresa_encontrada === false && (
                      <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-yellow-800 text-sm flex items-center">
                          <Info className="w-4 h-4 mr-2" />
                          No se puede procesar el pago porque la empresa no está
                          registrada en nuestra base de datos.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default OCREnhancedPage;
