import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { usePayment } from "../context/PaymentContext";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/shared/Layout";
import { SERVICE_PROCESSING_FEE } from "../utils/mockData";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const { currentService, paymentFlow, resetPaymentFlow } = usePayment();
  const { user } = useAuth();
  const [transactionId] = useState(
    () => `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`
  );

  useEffect(() => {
    // Si no hay datos de pago, redirigir al dashboard
    if (!currentService) {
      navigate("/dashboard");
    }
  }, [currentService, navigate]);

  const handleNewPayment = () => {
    resetPaymentFlow();
    navigate("/dashboard");
  };

  const handleDownloadReceipt = () => {
    // Calcular el monto total (OCR + costo del servicio)
    const ocrData = paymentFlow.ocrData;
    const baseAmount =
      ocrData?.amount ||
      ocrData?.numericAmount ||
      (ocrData?.monto
        ? parseFloat(ocrData.monto.replace(/[^0-9.,]/g, "").replace(",", "."))
        : null) ||
      currentService?.numericAmount ||
      15000;
    const totalAmount = baseAmount + SERVICE_PROCESSING_FEE.numericAmount;

    // Simular descarga de comprobante
    const receiptData = {
      transactionId,
      service: currentService?.name,
      baseAmount: baseAmount,
      processingFee: SERVICE_PROCESSING_FEE.numericAmount,
      totalAmount: totalAmount,
      date: new Date().toLocaleString("es-AR"),
      customer: paymentFlow.customerNumber,
      bank: user?.bank,
    };

    console.log("Descargando comprobante:", receiptData);
    alert("Comprobante descargado exitosamente 📄");
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
    }).format(amount);
  };

  const formatDate = () => {
    return new Date().toLocaleString("es-AR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!currentService) {
    return null;
  }

  // Calcular el monto total (OCR + costo del servicio)
  const ocrData = paymentFlow.ocrData;
  const baseAmount =
    ocrData?.amount ||
    ocrData?.numericAmount ||
    (ocrData?.monto
      ? parseFloat(ocrData.monto.replace(/[^0-9.,]/g, "").replace(",", "."))
      : null) ||
    currentService?.numericAmount ||
    15000;
  const totalAmount = baseAmount + SERVICE_PROCESSING_FEE.numericAmount;

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Success Animation */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-4">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center animate-pulse">
                <span className="text-3xl text-white">✓</span>
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              ¡Pago Exitoso!
            </h1>
            <p className="text-xl text-gray-600">
              Tu pago ha sido procesado correctamente
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Transaction Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Payment Summary */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-semibold text-gray-900">
                    Comprobante de Pago
                  </h2>
                  <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    APROBADO
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Número de Transacción
                      </label>
                      <p className="text-lg font-mono bg-gray-50 p-3 rounded-lg border">
                        {transactionId}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Fecha y Hora
                      </label>
                      <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">
                        {formatDate()}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Servicio Pagado
                      </label>
                      <div className="flex items-center space-x-3 bg-gray-50 p-3 rounded-lg">
                        <span className="text-2xl">{currentService.icon}</span>
                        <div>
                          <p className="font-medium text-gray-900">
                            {currentService.name}
                          </p>
                          <p className="text-sm text-gray-600">
                            {currentService.category}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cliente
                      </label>
                      <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">
                        {paymentFlow.customerNumber || "No especificado"}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Método de Pago
                      </label>
                      <div className="flex items-center space-x-3 bg-gray-50 p-3 rounded-lg">
                        <div className="w-8 h-6 bg-gradient-to-r from-blue-600 to-blue-700 rounded flex items-center justify-center">
                          <span className="text-white text-xs font-bold">
                            💳
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {user?.bank}
                          </p>
                          <p className="text-xs text-gray-600">
                            **** **** **** 1234
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Monto Total
                      </label>
                      <p className="text-2xl font-bold text-green-600 bg-green-50 p-3 rounded-lg border border-green-200">
                        {formatAmount(totalAmount)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* OCR Details */}
                {paymentFlow.ocrData && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">
                      Detalles de la Factura (OCR)
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700">
                          Período
                        </label>
                        <p className="text-sm text-gray-900">
                          {paymentFlow.ocrData.period}
                        </p>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700">
                          Vencimiento
                        </label>
                        <p className="text-sm text-gray-900">
                          {paymentFlow.ocrData.dueDate}
                        </p>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700">
                          Código
                        </label>
                        <p className="text-xs text-gray-900 font-mono">
                          {paymentFlow.ocrData.barcode?.slice(0, 12)}...
                        </p>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700">
                          Precisión OCR
                        </label>
                        <p className="text-sm text-green-600 font-medium">
                          98.5%
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Next Steps */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-3">
                  ¿Qué sigue?
                </h3>
                <ul className="space-y-2 text-blue-800">
                  <li className="flex items-center">
                    <span className="mr-2">📧</span>
                    <span>
                      Recibirás un email de confirmación en los próximos minutos
                    </span>
                  </li>
                  <li className="flex items-center">
                    <span className="mr-2">⏰</span>
                    <span>
                      El pago será acreditado dentro de las próximas 24-48 horas
                    </span>
                  </li>
                  <li className="flex items-center">
                    <span className="mr-2">📱</span>
                    <span>Puedes verificar el estado en tu homebanking</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Action Panel */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">
                  Acciones
                </h3>

                <div className="space-y-4">
                  <button
                    onClick={handleDownloadReceipt}
                    className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center"
                  >
                    <span className="mr-2">📄</span>
                    Descargar Comprobante
                  </button>

                  <button
                    onClick={() =>
                      navigator.share?.({
                        title: "Comprobante de Pago",
                        text: `Pago exitoso de ${formatAmount(totalAmount)} a ${
                          currentService?.name
                        }`,
                        url: window.location.href,
                      }) || alert("Función de compartir no disponible")
                    }
                    className="w-full py-3 px-4 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center"
                  >
                    <span className="mr-2">📤</span>
                    Compartir Comprobante
                  </button>

                  <button
                    onClick={handleNewPayment}
                    className="w-full py-3 px-4 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors flex items-center justify-center"
                  >
                    <span className="mr-2">🏠</span>
                    Volver al Dashboard
                  </button>
                </div>

                {/* Support */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h4 className="font-medium text-gray-900 mb-3">
                    ¿Necesitas ayuda?
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-600">
                      <span className="font-medium">Soporte:</span>{" "}
                      0800-555-PAGO
                    </p>
                    <p className="text-gray-600">
                      <span className="font-medium">Email:</span>{" "}
                      ayuda@pagomiscuentas.com
                    </p>
                    <p className="text-gray-600">
                      <span className="font-medium">Chat:</span> Disponible 24/7
                    </p>
                  </div>
                </div>

                {/* Security Badge */}
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <div className="flex items-center text-xs text-gray-500">
                    <span className="mr-2">🔒</span>
                    <span>Transacción protegida por SSL</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-500 mt-1">
                    <span className="mr-2">🛡️</span>
                    <span>Certificado por PRISMA</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rating */}
          <div className="mt-8 bg-white rounded-lg shadow-sm p-6 text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              ¿Cómo calificarías tu experiencia?
            </h3>
            <div className="flex justify-center space-x-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  className="text-2xl text-yellow-400 hover:text-yellow-500 transition-colors"
                  onClick={() =>
                    alert(`¡Gracias por tu calificación de ${star} estrellas!`)
                  }
                >
                  ⭐
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-600">
              Tu opinión nos ayuda a mejorar el servicio
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PaymentSuccess;
