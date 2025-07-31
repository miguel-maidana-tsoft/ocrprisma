import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { mockBanks, mockUser } from "../../utils/mockData";
import BankSelector from "./BankSelector";

const LoginForm = () => {
  const [selectedBank, setSelectedBank] = useState("bbva");
  const [documentType, setDocumentType] = useState("dni");
  const [documentNumber, setDocumentNumber] = useState("12345678");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("document"); // 'document' or 'user'

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Simulate login process
    setTimeout(() => {
      const selectedBankData = mockBanks.find(
        (bank) => bank.id === selectedBank
      );
      const userData = {
        ...mockUser,
        bank: selectedBankData?.name || "BBVA",
        document: `${documentType.toUpperCase()} ${documentNumber}`,
      };

      login(userData, "mock-jwt-token");
      navigate("/dashboard");
      setLoading(false);
    }, 1500);
  };

  const documentTypes = [
    { value: "dni", label: "DNI" },
    { value: "cuil", label: "CUIL" },
    { value: "cuit", label: "CUIT" },
    { value: "passport", label: "Pasaporte" },
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <img
            src="/pagoMisCuentas.png"
            alt="PagoMisCuentas"
            className="h-12 w-auto"
          />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Ingresá con tu banco
        </h2>
      </div>

      {/* Tabs */}
      <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setActiveTab("document")}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === "document"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          DOCUMENTO
        </button>
        <button
          onClick={() => setActiveTab("user")}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === "user"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          USUARIO
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Bank Selection */}
        <BankSelector
          selectedBank={selectedBank}
          onBankChange={setSelectedBank}
          banks={mockBanks}
        />

        {/* Document Section */}
        {activeTab === "document" && (
          <>
            {/* Document Type and Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Documento
              </label>
              <div className="flex space-x-2">
                <div className="relative flex-shrink-0">
                  <select
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded-md px-3 py-3 pr-8 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    {documentTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
                <input
                  type="text"
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value)}
                  placeholder="Número"
                  className="flex-1 border border-gray-300 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Clave
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ingresá tu clave"
                required
              />
            </div>
          </>
        )}

        {/* User Section */}
        {activeTab === "user" && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Usuario
              </label>
              <input
                type="text"
                className="w-full border border-gray-300 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ingresá tu usuario"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Clave
              </label>
              <input
                type="password"
                className="w-full border border-gray-300 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ingresá tu clave"
                required
              />
            </div>
          </>
        )}

        {/* Forgot Password */}
        <div className="text-center">
          <button
            type="button"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Olvidé mi clave
          </button>
        </div>

        {/* Buttons */}
        <div className="flex space-x-3">
          <button
            type="submit"
            disabled={loading}
            className={`flex-1 py-3 px-4 rounded-md font-medium transition-colors ${
              loading
                ? "bg-gray-400 text-white cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            {loading ? "Ingresando..." : "INGRESAR"}
          </button>

          <button
            type="button"
            className="px-6 py-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-medium transition-colors"
          >
            VOLVER
          </button>
        </div>
      </form>

      {/* Demo Info */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-800 text-center">
          <strong>Demo:</strong> Usa cualquier banco y documento para ingresar
        </p>
      </div>
    </div>
  );
};

export default LoginForm;
