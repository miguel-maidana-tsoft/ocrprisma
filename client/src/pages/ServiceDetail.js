import React, { useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { usePayment } from "../context/PaymentContext";
import Layout from "../components/shared/Layout";
import { useAuth } from "../context/AuthContext";
import { mockServices } from "../utils/mockData";
import { ArrowLeft, Upload, FileText, Clock, CreditCard } from "lucide-react";

const ServiceDetail = () => {
  const { serviceId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { startPaymentFlow, currentService } = usePayment();

  // Get service data from location state or find by ID
  const service =
    location.state?.service || mockServices.find((s) => s.id === serviceId);

  useEffect(() => {
    if (service && (!currentService || currentService.id !== service.id)) {
      startPaymentFlow(service);
    }
  }, [service?.id, currentService?.id, startPaymentFlow]);

  const handleBackToDashboard = () => {
    navigate("/dashboard");
  };

  const handleUploadBill = () => {
    console.log("handleUploadBill clicked");
    console.log("Navigating to OCR page...");

    // Simplificar: navegar directo sin contexto por ahora
    navigate("/ocr", {
      state: {
        service: service,
        fromService: true,
      },
    });
  };

  if (!service) {
    return (
      <Layout user={user}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900">
              Servicio no encontrado
            </h2>
            <button
              onClick={handleBackToDashboard}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Volver al Dashboard
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout user={user}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
          <button
            onClick={handleBackToDashboard}
            className="hover:text-blue-600 transition-colors"
          >
            Dashboard
          </button>
          <span>/</span>
          <span className="text-gray-900 font-medium">{service.name}</span>
        </div>

        {/* Back Button */}
        <button
          onClick={handleBackToDashboard}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Volver al Dashboard</span>
        </button>

        {/* Service Header */}
        <div className="bg-white rounded-lg border border-gray-200 p-8 mb-8">
          <div className="flex items-center space-x-6">
            <div
              className={`w-20 h-20 rounded-xl ${service.color} flex items-center justify-center text-white text-3xl`}
            >
              {service.icon}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">
                {service.name}
              </h1>
              <p className="text-lg text-gray-600 mt-1">
                {service.description}
              </p>
              <p className="text-sm text-gray-500 mt-2">{service.category}</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-gray-900">
                {service.amount}
              </p>
              <div className="flex items-center text-orange-600 mt-2">
                <Clock size={16} className="mr-1" />
                <span className="text-sm">Vence: {service.nextDue}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* OCR Upload Option */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border-2 border-blue-200 p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                🚀 Subir Factura (OCR)
              </h3>
              <p className="text-gray-600 mb-6">
                Sube una foto o PDF de tu factura y nuestro sistema extraerá
                automáticamente los datos para el pago.
              </p>

              <div className="bg-white rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">
                  ✨ Ventajas del OCR:
                </h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Extracción automática de datos</li>
                  <li>• 98.5% de precisión</li>
                  <li>• Menos errores de transcripción</li>
                  <li>• Proceso más rápido</li>
                </ul>
              </div>

              <button
                onClick={handleUploadBill}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <Upload size={20} />
                <span>Subir Factura</span>
              </button>
            </div>
          </div>

          {/* Manual Entry Option */}
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Carga Manual
              </h3>
              <p className="text-gray-600 mb-6">
                Ingresa manualmente los datos de tu factura como siempre lo has
                hecho.
              </p>

              <div className="bg-white rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">
                  Datos necesarios:
                </h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Código de pago</li>
                  <li>• Fecha de vencimiento</li>
                  <li>• Monto a pagar</li>
                  <li>• Número de cliente</li>
                </ul>
              </div>

              <button
                disabled
                className="w-full bg-gray-300 text-gray-500 font-bold py-3 px-6 rounded-lg cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <CreditCard size={20} />
                <span>Próximamente</span>
              </button>
            </div>
          </div>
        </div>

        {/* Service Info */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Información del Servicio
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">
                Detalles de la Cuenta
              </h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>
                  <strong>Empresa:</strong> {service.name}
                </li>
                <li>
                  <strong>Servicio:</strong> {service.category}
                </li>
                <li>
                  <strong>Estado:</strong>{" "}
                  <span className="text-orange-600">Pendiente de pago</span>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">
                Información de Pago
              </h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>
                  <strong>Monto:</strong> {service.amount}
                </li>
                <li>
                  <strong>Vencimiento:</strong> {service.nextDue}
                </li>
                <li>
                  <strong>Método de pago:</strong> {user.bank}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ServiceDetail;
