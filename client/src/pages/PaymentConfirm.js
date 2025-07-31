import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePayment } from "../context/PaymentContext";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/shared/Layout";
import { SERVICE_PROCESSING_FEE } from "../utils/mockData";

const PaymentConfirm = () => {
  const navigate = useNavigate();
  const { paymentFlow, currentService, resetPaymentFlow } = usePayment();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  // Si no hay datos de pago, redirigir al dashboard
  React.useEffect(() => {
    if (!currentService) {
      navigate("/dashboard");
    }
  }, [currentService, navigate]);

  const handleConfirmPayment = async () => {
    setIsProcessing(true);

    // Simular procesamiento del pago
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Navegar a página de éxito
    navigate("/payment-success");
  };

  const handleCancel = () => {
    resetPaymentFlow();
    navigate("/dashboard");
  };

  const handleBackToOCR = () => {
    navigate("/ocr");
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(amount);
  };

  if (!currentService) {
    return null;
  }

  const ocrData = paymentFlow.ocrData;
  console.log("🧾 OCR Data in PaymentConfirm:", ocrData);

  // Usar el monto del OCR si está disponible, sino usar el del servicio
  const baseAmount =
    ocrData?.amount ||
    ocrData?.numericAmount ||
    (ocrData?.monto
      ? parseFloat(ocrData.monto.replace(/[^0-9.,]/g, "").replace(",", "."))
      : null) ||
    currentService.numericAmount ||
    15000;

  // Agregar el costo del servicio de procesamiento OCR
  const processingFee = SERVICE_PROCESSING_FEE.numericAmount;
  const totalAmount = baseAmount + processingFee;

  console.log(
    "💰 Base amount:",
    baseAmount,
    "Processing fee:",
    processingFee,
    "Total:",
    totalAmount
  );

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Confirmar Pago
            </h1>
            <p className="text-gray-600">
              Revisa los datos extraídos automáticamente con OCR antes de
              proceder
            </p>
            {ocrData && (
              <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                🤖 Datos extraídos automáticamente con OCR
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Payment Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Service Information */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <span className="text-2xl mr-3">{currentService.icon}</span>
                  Servicio a Pagar
                </h2>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Empresa:</span>
                    <span className="font-medium">{currentService.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Categoría:</span>
                    <span className="font-medium">
                      {currentService.category}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cliente:</span>
                    <span className="font-medium">
                      {ocrData?.customerNumber || "No especificado"}
                    </span>
                  </div>
                </div>
              </div>

              {/* OCR Data */}
              {ocrData && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                    <span className="text-2xl mr-3">🤖</span>
                    Datos Extraídos (OCR)
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Número de Cliente
                        </label>
                        <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-2 rounded">
                          {ocrData.customerNumber}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Fecha de Vencimiento
                        </label>
                        <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-2 rounded">
                          {ocrData.dueDate}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Período
                        </label>
                        <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-2 rounded">
                          {ocrData.period}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          Código de Barras
                        </label>
                        <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-2 rounded font-mono text-xs">
                          {ocrData.barcode}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Method */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <span className="text-2xl mr-3">💳</span>
                  Método de Pago
                </h2>
                <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-12 h-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded flex items-center justify-center">
                    <span className="text-white text-xs font-bold">BANK</span>
                  </div>
                  <div>
                    <p className="font-medium">
                      {user?.bank || "Banco Seleccionado"}
                    </p>
                    <p className="text-sm text-gray-600">**** **** **** 1234</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Resumen de Pago
                </h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Monto factura (OCR):</span>
                    <span className="font-medium">
                      {formatAmount(baseAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">
                      Costo de servicio OCR:
                    </span>
                    <span className="font-medium">
                      {formatAmount(processingFee)}
                    </span>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between">
                      <span className="text-lg font-semibold text-gray-900">
                        Total a pagar:
                      </span>
                      <span className="text-lg font-bold text-blue-600">
                        {formatAmount(totalAmount)}
                      </span>
                    </div>
                  </div>
                  {ocrData && (
                    <div className="mt-2 text-xs text-gray-500 text-center">
                      💡 Monto detectado automáticamente: $
                      {ocrData.monto || baseAmount}
                    </div>
                  )}
                </div>

                {/* Due Date Warning */}
                {ocrData?.dueDate && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
                    <div className="flex items-center">
                      <span className="text-yellow-600 mr-2">⚠️</span>
                      <div>
                        <p className="text-sm font-medium text-yellow-800">
                          Vence: {ocrData.dueDate}
                        </p>
                        <p className="text-xs text-yellow-600">
                          Verificar fecha antes del pago
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button
                    onClick={handleConfirmPayment}
                    disabled={isProcessing}
                    className={`w-full py-3 px-4 rounded-lg text-white font-medium text-center transition-colors ${
                      isProcessing
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800"
                    }`}
                  >
                    {isProcessing ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                        Procesando...
                      </div>
                    ) : (
                      "💳 Confirmar Pago"
                    )}
                  </button>

                  <button
                    onClick={handleBackToOCR}
                    disabled={isProcessing}
                    className="w-full py-3 px-4 rounded-lg bg-gray-100 text-gray-700 font-medium border border-gray-300 hover:bg-gray-200 transition-colors"
                  >
                    ← Editar Datos OCR
                  </button>

                  <button
                    onClick={handleCancel}
                    disabled={isProcessing}
                    className="w-full py-3 px-4 rounded-lg text-gray-600 font-medium hover:bg-gray-50 transition-colors"
                  >
                    Cancelar y Volver al Dashboard
                  </button>
                </div>

                {/* Security Info */}
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="flex items-center text-xs text-gray-500">
                    <span className="mr-2">🔒</span>
                    <span>Transacción segura con encriptación SSL</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PaymentConfirm;
