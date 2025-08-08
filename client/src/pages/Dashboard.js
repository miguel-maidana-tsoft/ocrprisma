import React from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/shared/Layout";
import ServiceCard from "../components/dashboard/ServiceCard";
import QuickPay from "../components/dashboard/QuickPay";
import UserProfile from "../components/dashboard/UserProfile";
import { mockUser, mockServices, mockRecentPayments } from "../utils/mockData";
import { CreditCard, Clock, TrendingUp, Star, Scan } from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();

  const handleServiceSelect = (service) => {
    navigate(`/service/${service.id}`, {
      state: { service },
    });
  };

  // Próximos vencimientos (próximos 7 días)
  const upcomingPayments = mockServices.filter((service) => {
    const dueDate = new Date(service.nextDue.split("/").reverse().join("-"));
    const today = new Date();
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7 && diffDays >= 0;
  });

  return (
    <Layout user={mockUser}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            ¡Hola, {mockUser.name.split(" ")[0]}! 👋
          </h1>
          <p className="text-gray-600 mt-2">
            Hoy es{" "}
            {new Date().toLocaleDateString("es-AR", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <CreditCard className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Servicios Activos
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {mockServices.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Por Vencer (7 días)
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {upcomingPayments.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Pagados este Mes
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {mockRecentPayments.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Star className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  OCR Disponible
                </p>
                <p className="text-2xl font-bold text-purple-600">¡Nuevo!</p>
              </div>
            </div>
          </div>
        </div>

        {/* OCR Payment Button */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
            <div className="flex flex-col sm:flex-row items-center justify-between">
              <div className="flex items-center space-x-4 mb-4 sm:mb-0">
                <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <Scan className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Pagar con OCR</h3>
                  <p className="text-blue-100">
                    Escanea tu factura con la cámara o sube una foto para
                    extraer automáticamente los datos de pago
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate("/ocr")}
                className="bg-white text-blue-600 hover:bg-blue-50 font-medium py-3 px-6 rounded-lg transition-colors flex items-center space-x-2"
              >
                <Scan className="w-5 h-5" />
                <span>Escanear Factura</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Próximos Vencimientos */}
            {upcomingPayments.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    📅 Próximos Vencimientos
                  </h2>
                  <span className="text-sm text-gray-500">
                    {upcomingPayments.length} cuenta
                    {upcomingPayments.length !== 1 ? "s" : ""} por vencer
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  {upcomingPayments.map((service) => (
                    <ServiceCard key={service.id} service={service} />
                  ))}
                </div>
              </div>
            )}

            {/* Todos los Servicios */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    💳 Pago Manual por Servicio
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Selecciona un servicio específico para pagar manualmente
                  </p>
                </div>
                <span className="text-sm text-gray-500">
                  {mockServices.length} servicios
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mockServices.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Pay */}
            <QuickPay
              services={mockServices}
              onServiceSelect={handleServiceSelect}
            />

            {/* User Profile */}
            <UserProfile user={mockUser} recentPayments={mockRecentPayments} />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
