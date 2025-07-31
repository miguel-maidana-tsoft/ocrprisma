import React from "react";
import { CheckCircle, Clock, AlertCircle } from "lucide-react";

const UserProfile = ({ user, recentPayments }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case "failed":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "completed":
        return "Pagado";
      case "pending":
        return "Pendiente";
      case "failed":
        return "Falló";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* User Info Card */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-blue-600">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{user.name}</h2>
            <p className="text-gray-600">{user.document}</p>
            <p className="text-sm text-gray-500">
              Paga a través de: <span className="font-medium">{user.bank}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Account Summary */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Resumen de Cuenta
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-600">6</p>
            <p className="text-sm text-gray-600">Servicios Activos</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <p className="text-2xl font-bold text-green-600">3</p>
            <p className="text-sm text-gray-600">Pagos este Mes</p>
          </div>
        </div>
      </div>

      {/* Recent Payments */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Pagos Recientes
        </h3>
        <div className="space-y-3">
          {recentPayments.map((payment) => (
            <div
              key={payment.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                {getStatusIcon(payment.status)}
                <div>
                  <p className="font-medium text-gray-900">{payment.service}</p>
                  <p className="text-sm text-gray-500">{payment.date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900">{payment.amount}</p>
                <p className="text-xs text-gray-500">
                  {getStatusText(payment.status)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
