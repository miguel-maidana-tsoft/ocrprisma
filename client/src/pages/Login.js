import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/shared/Layout";
import LoginForm from "../components/auth/LoginForm";

const Login = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  return (
    <Layout showHeader={false}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600"></div>
        </div>

        {/* Login Content */}
        <div className="relative z-10 w-full max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Branding */}
            <div className="text-center lg:text-left space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center justify-center lg:justify-start">
                  <img
                    src="/pagoMisCuentas-removebg-preview.png"
                    alt="PagoMisCuentas"
                    className="h-16 w-auto"
                  />
                </div>
                <p className="text-xl text-gray-600 max-w-lg">
                  La forma más fácil de pagar tus servicios con tecnología OCR
                </p>
              </div>

              {/* Features */}
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 text-lg">📱</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Fácil y Rápido
                      </h3>
                      <p className="text-sm text-gray-600">
                        Solo una foto de tu factura
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <span className="text-green-600 text-lg">🔒</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Seguro</h3>
                      <p className="text-sm text-gray-600">
                        Tecnología bancaria
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <span className="text-purple-600 text-lg">🤖</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        OCR Inteligente
                      </h3>
                      <p className="text-sm text-gray-600">
                        98.5% de precisión
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm">
                    <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <span className="text-yellow-600 text-lg">⚡</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        Instantáneo
                      </h3>
                      <p className="text-sm text-gray-600">
                        Sin errores de tipeo
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Supported Services */}
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4">
                  Servicios Compatibles
                </h3>
                <div className="flex flex-wrap gap-3">
                  {[
                    "⚡ EDESUR",
                    "💧 AYSA",
                    "📱 Movistar",
                    "🔥 Gas Natural",
                    "🌐 Internet",
                    "📺 Cable",
                  ].map((service, index) => (
                    <span
                      key={index}
                      className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {service}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="flex justify-center lg:justify-end">
              <LoginForm />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="absolute bottom-4 left-0 right-0 text-center">
          <p className="text-gray-500 text-sm">
            Powered by{" "}
            <span className="font-semibold text-blue-600">
              PRISMA MEDIOS DE PAGO
            </span>
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default Login;
