import React from "react";
import { useNavigate } from "react-router-dom";
import { Clock, ChevronRight } from "lucide-react";

const ServiceCard = ({ service }) => {
  const navigate = useNavigate();

  const handlePayService = () => {
    navigate(`/service/${service.id}`, {
      state: { service },
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
      <div className="p-4">
        <div className="flex items-start justify-between">
          {/* Service Info */}
          <div className="flex items-center space-x-3">
            <div
              className={`w-12 h-12 rounded-lg ${service.color} flex items-center justify-center text-white text-xl`}
            >
              {service.icon}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{service.name}</h3>
              <p className="text-sm text-gray-500">{service.description}</p>
              <p className="text-xs text-gray-400">{service.category}</p>
            </div>
          </div>

          {/* Amount & Status */}
          <div className="text-right">
            <p className="text-lg font-bold text-gray-900">{service.amount}</p>
            <div className="flex items-center text-xs text-orange-600 mt-1">
              <Clock size={12} className="mr-1" />
              Vence: {service.nextDue}
            </div>
          </div>
        </div>

        {/* Pay Button */}
        <div className="mt-4 pt-3 border-t border-gray-100">
          <button
            onClick={handlePayService}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors"
          >
            <span>Pagar Cuenta</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServiceCard;
