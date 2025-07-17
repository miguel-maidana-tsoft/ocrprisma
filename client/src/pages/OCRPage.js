import React, { useState, useCallback, useEffect } from "react";
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { Toaster, toast } from "react-hot-toast";
import {
  Scan,
  RefreshCw,
  CreditCard,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Info,
} from "lucide-react";

import FileUpload, { FilePreview } from "../components/FileUpload";
import ProcessingSteps from "../components/ProcessingSteps";
import InvoiceDataDisplay from "../components/InvoiceDataDisplay";
import Layout from "../components/shared/Layout";
import { useAuth } from "../context/AuthContext";
import { usePayment } from "../context/PaymentContext";
import { invoiceService, ocrService } from "../services/api";

const OCRPage = () => {
  const { serviceId } = useParams();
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
  const [supportedCompanies, setSupportedCompanies] = useState([]);

  // Debug: Log state changes
  useEffect(() => {
    console.log('📋 InvoiceData changed:', invoiceData);
  }, [invoiceData]);

  useEffect(() => {
    console.log('✅ ValidationResult changed:', validationResult);
  }, [validationResult]);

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
    setProgress({});
    setCurrentStep(null);
    setShowDetails(false);
  }, []);

  // Simular progreso de procesamiento
  const simulateProgress = useCallback((stepName, duration = 2000) => {
    return new Promise((resolve) => {
      setCurrentStep(stepName);
      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += Math.random() * 15;
        if (currentProgress >= 100) {
          currentProgress = 100;
          clearInterval(interval);
          setProgress(prev => ({ ...prev, [stepName]: 100 }));
          resolve();
        } else {
          setProgress(prev => ({ ...prev, [stepName]: currentProgress }));
        }
      }, duration / 20);
    });
  }, []);

  // Procesar archivo OCR
  const handleProcessFile = useCallback(async () => {
    if (!selectedFile) return;

    setProcessing(true);
    setProcessingError(null);
    setInvoiceData(null);
    setValidationResult(null);

    try {
      // Paso 1: Subir archivo
      console.log('🚀 Starting upload step');
      await simulateProgress("upload", 1500);
      
      // Paso 2: Procesamiento OCR
      console.log('🔍 Starting OCR step');
      await simulateProgress("ocr", 3000);
      
      // Paso 3: Extracción de datos
      console.log('⚡ Starting extraction step');
      await simulateProgress("extraction", 1500);      // Llamada real al API
      const result = await invoiceService.processInvoice(selectedFile);
      
      console.log('🔍 API Response:', result);
      console.log('📊 OCR Result:', result.ocrResult);
      
      // Extraer datos del OCR real
      let invoiceDataToUse = null;
      if (result.ocrResult?.invoiceData) {
        console.log('📊 Datos extraídos:', result.ocrResult.invoiceData);
        const ocrData = result.ocrResult.invoiceData;
        
        invoiceDataToUse = {
          // Datos principales extraídos por OCR
          empresa: ocrData.empresa,
          codigo_pago: ocrData.codigo_pago,
          monto: ocrData.monto,
          vencimiento: ocrData.vencimiento,
          
          // Datos adicionales para el contexto de pago
          customerNumber: ocrData.codigo_pago,
          dueDate: ocrData.vencimiento,
          period: 'Período detectado automáticamente',
          barcode: 'Detectado por OCR',
          confidence: ocrData.confidence || 90,
          
          // Asegurar que el monto sea numérico para cálculos
          numericAmount: parseFloat(ocrData.monto.replace(/[^0-9.,]/g, '').replace(',', '.'))
        };
        
        console.log('📊 Created invoice data:', invoiceDataToUse);
      } else {
        console.log('❌ No OCR data received from API');
        throw new Error('No se pudieron extraer datos de la factura');
      }
      
      setInvoiceData(invoiceDataToUse);
      
      // Paso 4: Completado
      console.log('✅ Setting complete step');
      setCurrentStep("complete");
      
      // Validar automáticamente
      if (invoiceDataToUse) {
        console.log('🔍 About to validate data:', invoiceDataToUse);
        const validation = await invoiceService.validateInvoiceData(invoiceDataToUse);
        console.log('✅ Validation Result:', validation);
        setValidationResult(validation);
      } else {
        console.log('❌ No data received from API');
      }

      toast.success("¡Factura procesada exitosamente!");
      
    } catch (error) {
      console.error("Error procesando archivo:", error);
      setProcessingError(error.message || "Error procesando el archivo");
      toast.error("Error procesando la factura");
    } finally {
      setProcessing(false);
      // NO borrar currentStep para que se mantenga visible
    }
  }, [selectedFile, simulateProgress]);

  // Proceder al pago
  const handleProceedToPayment = () => {
    if (invoiceData && validationResult?.valid) {
      console.log('🚀 Proceeding to payment with data:', invoiceData);
      
      // Si no hay servicio específico, crear uno basado en los datos del OCR
      let serviceToUse = service;
      if (!serviceToUse && invoiceData.empresa) {
        // Crear un servicio dinámico basado en la empresa detectada
        serviceToUse = {
          id: invoiceData.empresa.toLowerCase(),
          name: invoiceData.empresa,
          category: 'Detectado automáticamente',
          icon: '⚡', // Ícono por defecto
          color: 'bg-blue-500',
          description: `Factura de ${invoiceData.empresa}`,
          amount: `$${invoiceData.monto}`,
          numericAmount: invoiceData.numericAmount || parseFloat((invoiceData.monto || '0').replace(/[^0-9.,]/g, '').replace(',', '.')),
          status: 'detected'
        };
        
        // Iniciar el flujo de pago con el servicio detectado
        startPaymentFlow(serviceToUse);
      }
      
      // Asegurar que todos los datos necesarios estén presentes
      const ocrDataForContext = {
        ...invoiceData,
        // Asegurar campos necesarios para el pago
        amount: invoiceData.numericAmount || parseFloat((invoiceData.monto || '0').replace(/[^0-9.,]/g, '').replace(',', '.')),
        customerNumber: invoiceData.customerNumber || invoiceData.codigo_pago,
        dueDate: invoiceData.dueDate || invoiceData.vencimiento,
        period: invoiceData.period || 'Periodo actual',
        barcode: invoiceData.barcode || 'N/A'
      };
      
      // Completar el paso OCR en el contexto
      completeOCR(ocrDataForContext);
      // Navegar a confirmación
      navigate('/payment-confirm');
    }
  };

  // Limpiar y empezar de nuevo
  const handleReset = useCallback(() => {
    setSelectedFile(null);
    setInvoiceData(null);
    setValidationResult(null);
    setProcessingError(null);
    setProgress({});
    setCurrentStep(null);
    setShowDetails(false);
  }, []);

  // Volver al detalle del servicio
  const handleBackToService = () => {
    const targetServiceId = service?.id || serviceId;
    navigate(`/service/${targetServiceId}`, {
      state: { service: service }
    });
  };

  return (
    <Layout user={user}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Toaster position="top-right" />
        
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            
            {/* Breadcrumb y Back Button */}
            <div className="mb-6">
              <div className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
                <button 
                  onClick={() => navigate('/dashboard')}
                  className="hover:text-blue-600 transition-colors"
                >
                  Dashboard
                </button>
                <span>/</span>
                {service ? (
                  <>
                    <button 
                      onClick={handleBackToService}
                      className="hover:text-blue-600 transition-colors"
                    >
                      {service.name}
                    </button>
                    <span>/</span>
                  </>
                ) : null}
                <span className="text-gray-900 font-medium">
                  {service ? 'Subir Factura' : 'Pagar con OCR'}
                </span>
              </div>
              
              {service && (
                <button
                  onClick={handleBackToService}
                  className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <ArrowLeft size={20} />
                  <span>Volver a {service.name}</span>
                </button>
              )}
            </div>

            {/* Header con info del servicio */}
            {service && (
              <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-lg ${service.color} flex items-center justify-center text-white text-xl`}>
                    {service.icon}
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      Subir Factura - {service.name}
                    </h1>
                    <p className="text-gray-600 mt-1">
                      Sube tu factura y nuestro sistema extraerá automáticamente los datos
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Header para OCR directo */}
            {!service && (
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 mb-8 text-white">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                    <Scan className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold">
                      Pagar con OCR
                    </h1>
                    <p className="text-blue-100 mt-1">
                      Detectaremos automáticamente la empresa y el monto de tu factura
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Main Content */}
            <main className="space-y-6">
              
              {/* Header Principal */}
              <div className="text-center bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <Scan className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-gradient-prisma">
                    PRISMA OCR
                  </h1>
                </div>
                <p className="text-gray-600 text-responsive max-w-2xl mx-auto">
                  Procesamiento inteligente de facturas con tecnología de vanguardia.
                  Sube tu archivo y obtén los datos extraídos automáticamente.
                </p>
              </div>

              {/* Upload Section */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
                
                {!selectedFile ? (
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 text-center">
                      📄 Selecciona tu Factura
                    </h2>
                    <FileUpload onFileSelect={handleFileSelect} />
                    
                    {/* Empresas soportadas */}
                    {supportedCompanies.length > 0 && (
                      <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-blue-50 rounded-lg border border-blue-200">
                        <h3 className="font-bold text-blue-900 mb-3 sm:mb-4 flex items-center gap-2 text-responsive">
                          <Info className="w-4 h-4 sm:w-5 sm:h-5" />
                          Empresas Optimizadas
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
                          {supportedCompanies.map((company, index) => (
                            <div
                              key={index}
                              className="flex items-center gap-2 p-2 sm:p-3 bg-white rounded-lg border border-blue-200"
                            >
                              <span className="text-lg sm:text-xl">{company.icon}</span>
                              <span className="font-medium text-blue-900 text-xs sm:text-sm">
                                {company.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-6 sm:space-y-8">
                    
                    {/* File Preview */}
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 sm:mb-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                          📎 Archivo Seleccionado
                        </h2>
                        <button
                          onClick={handleReset}
                          className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-all text-responsive"
                        >
                          <RefreshCw className="w-4 h-4" />
                          Cambiar Archivo
                        </button>
                      </div>
                      <FilePreview file={selectedFile} />
                    </div>

                    {/* Process Button */}
                    {!processing && !invoiceData && !processingError && (
                      <div className="text-center">
                        <button
                          onClick={handleProcessFile}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-xl hover:shadow-lg transform hover:scale-105 transition-all duration-200 flex items-center gap-2 sm:gap-3 mx-auto text-responsive"
                        >
                          <Scan className="w-5 h-5" />
                          Procesar con OCR
                        </button>
                      </div>
                    )}

                    {/* Processing Steps */}
                    {processing && (
                      <ProcessingSteps
                        currentStep={currentStep}
                        progress={progress}
                        className="animate-pulse"
                      />
                    )}

                    {/* Error Display */}
                    {processingError && (
                      <div className="p-4 sm:p-6 bg-red-50 border border-red-200 rounded-lg">
                        <h3 className="font-bold text-red-900 mb-2 text-responsive">
                          ❌ Error de Procesamiento
                        </h3>
                        <p className="text-red-800 text-responsive mb-4">{processingError}</p>
                        <button
                          onClick={handleProcessFile}
                          className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-responsive"
                        >
                          Reintentar
                        </button>
                      </div>
                    )}

                    {/* Results */}
                    {invoiceData && !processing && (
                      <div className="space-y-4 sm:space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
                            Datos Extraídos
                          </h2>
                          <button
                            onClick={() => setShowDetails(!showDetails)}
                            className="text-blue-600 hover:text-blue-800 font-medium transition-colors text-responsive"
                          >
                            {showDetails ? "Ocultar" : "Ver"} Detalles Técnicos
                          </button>
                        </div>

                        <InvoiceDataDisplay
                          invoiceData={invoiceData}
                          validation={validationResult}
                          showDetails={showDetails}
                        />

                        {/* Continue to Payment Button */}
                        <div className="flex flex-col sm:flex-row gap-4 pt-4 sm:pt-6">
                          <button
                            onClick={handleProceedToPayment}
                            disabled={!validationResult?.valid}
                            className={`flex-1 font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 sm:gap-3 text-responsive ${
                              validationResult?.valid
                                ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-lg transform hover:scale-105"
                                : "bg-gray-300 text-gray-500 cursor-not-allowed"
                            }`}
                          >
                            <CreditCard className="w-5 h-5" />
                            Continuar al Pago
                            <ArrowRight className="w-5 h-5" />
                          </button>
                          
                          <button
                            onClick={handleReset}
                            className="px-6 sm:px-8 py-3 sm:py-4 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors text-responsive"
                          >
                            Procesar Otra Factura
                          </button>
                        </div>

                        {/* Validation Errors */}
                        {!validationResult?.valid && validationResult?.errors && (
                          <div className="p-3 sm:p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-xs sm:text-sm text-yellow-800 text-center font-medium">
                              Corrige los errores antes de continuar al pago
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Resumen */}
                    {invoiceData && (
                      <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 sm:p-6">
                          <h4 className="font-bold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2 text-responsive">
                            <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                            Resumen del Pago
                          </h4>
                          <div className="space-y-2 sm:space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-white border-opacity-50">
                              <span className="text-gray-600 font-medium text-responsive">Empresa:</span>
                              <span className="font-bold text-gray-900 text-responsive">
                                {invoiceData.empresa || service?.name || "No detectado"}
                              </span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white border-opacity-50">
                              <span className="text-gray-600 font-medium text-responsive">Monto:</span>
                              <span className="font-bold text-xl sm:text-2xl text-green-600">
                                ${invoiceData.monto || "0.00"}
                              </span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                              <span className="text-gray-600 font-medium text-responsive">Vencimiento:</span>
                              <span className="font-bold text-gray-900 text-responsive">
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

              {/* Footer PRISMA */}
              <footer className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-gray-200 text-center">
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-center gap-2 sm:gap-3">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <Scan className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </div>
                    <span className="text-gradient-prisma font-bold text-sm sm:text-base">
                      PRISMA OCR
                    </span>
                  </div>
                  <p className="text-gray-600 text-xs sm:text-sm max-w-md mx-auto text-responsive">
                    Tecnología avanzada de reconocimiento óptico de caracteres para 
                    el procesamiento automático de facturas de servicios.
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
    </Layout>
  );
};

export default OCRPage;
