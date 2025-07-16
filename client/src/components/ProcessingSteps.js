import React from "react";
import {
  CheckCircle,
  Clock,
  Upload,
  Search,
  FileText,
  Zap,
} from "lucide-react";

const ProcessingSteps = ({ currentStep, progress = {}, error = null }) => {
  const steps = [
    {
      id: "upload",
      title: "Subir Archivo",
      description: "Cargando archivo al servidor",
      icon: Upload,
      duration: "~1s",
    },
    {
      id: "ocr",
      title: "Procesamiento OCR",
      description: "Extrayendo texto de la imagen",
      icon: Search,
      duration: "~3-5s",
    },
    {
      id: "extraction",
      title: "Extracción IA",
      description: "Identificando datos de factura",
      icon: Zap,
      duration: "~1s",
    },
    {
      id: "complete",
      title: "Completado",
      description: "Datos listos para revisar",
      icon: CheckCircle,
      duration: "",
    },
  ];

  const getStepStatus = (stepId) => {
    if (error) {
      if (stepId === currentStep) return "error";
      const stepIndex = steps.findIndex((s) => s.id === stepId);
      const currentIndex = steps.findIndex((s) => s.id === currentStep);
      return stepIndex < currentIndex ? "completed" : "pending";
    }

    if (stepId === currentStep) return "active";

    const stepIndex = steps.findIndex((s) => s.id === stepId);
    const currentIndex = steps.findIndex((s) => s.id === currentStep);

    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex + 1 && currentStep === "complete")
      return "completed";

    return "pending";
  };

  const getStepProgress = (stepId) => {
    if (stepId === currentStep && progress[stepId]) {
      return progress[stepId].progress || 0;
    }
    return getStepStatus(stepId) === "completed" ? 100 : 0;
  };

  const getStepClasses = (status) => {
    const baseClasses =
      "flex items-center p-4 rounded-lg border transition-all duration-300 ";

    switch (status) {
      case "completed":
        return baseClasses + "bg-green-50 border-green-200 text-green-800";
      case "active":
        return (
          baseClasses +
          "bg-blue-50 border-blue-200 text-blue-800 ring-2 ring-blue-100"
        );
      case "error":
        return baseClasses + "bg-red-50 border-red-200 text-red-800";
      default:
        return baseClasses + "bg-gray-50 border-gray-200 text-gray-600";
    }
  };

  const getIconClasses = (status) => {
    const baseClasses = "w-6 h-6 flex-shrink-0 ";

    switch (status) {
      case "completed":
        return baseClasses + "text-green-600";
      case "active":
        return baseClasses + "text-blue-600";
      case "error":
        return baseClasses + "text-red-600";
      default:
        return baseClasses + "text-gray-400";
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Progreso del Procesamiento
        </h3>
        <p className="text-gray-600 text-sm">
          Seguimiento en tiempo real del análisis de tu factura
        </p>
      </div>

      <div className="space-y-4">
        {steps.map((step, index) => {
          const status = getStepStatus(step.id);
          const stepProgress = getStepProgress(step.id);
          const Icon = step.icon;
          const isLast = index === steps.length - 1;

          return (
            <div key={step.id} className="relative">
              <div className={getStepClasses(status)}>
                <div className="flex items-center flex-1">
                  {/* Icono */}
                  <div className="relative">
                    {status === "active" ? (
                      <div className="animate-spin">
                        <Icon className={getIconClasses(status)} />
                      </div>
                    ) : (
                      <Icon className={getIconClasses(status)} />
                    )}
                  </div>

                  {/* Contenido */}
                  <div className="ml-4 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">{step.title}</h4>
                      {step.duration && (
                        <span className="text-xs text-gray-500">
                          {step.duration}
                        </span>
                      )}
                    </div>
                    <p className="text-sm opacity-75 mt-1">
                      {progress[step.id]?.message || step.description}
                    </p>

                    {/* Barra de progreso */}
                    {status === "active" && stepProgress > 0 && (
                      <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${stepProgress}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Estado visual */}
                  <div className="ml-4 flex-shrink-0">
                    {status === "completed" && (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                    {status === "active" && (
                      <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                    )}
                    {status === "error" && (
                      <div className="w-5 h-5 bg-red-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">!</span>
                      </div>
                    )}
                    {status === "pending" && (
                      <Clock className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* Conector */}
              {!isLast && (
                <div className="flex justify-center py-2">
                  <div
                    className={`w-0.5 h-6 ${
                      status === "completed" ? "bg-green-300" : "bg-gray-200"
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Información adicional */}
      {currentStep && !error && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Tiempo estimado total:</span>
            <span className="font-medium text-gray-900">~5-10 segundos</span>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="w-5 h-5 bg-red-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">!</span>
                </div>
              </div>
              <div className="ml-3">
                <h4 className="text-red-800 font-medium text-sm">
                  Error en el procesamiento
                </h4>
                <p className="text-red-600 text-sm mt-1">
                  {error.message || "Ocurrió un error inesperado"}
                </p>
                {error.code && (
                  <p className="text-red-500 text-xs mt-1">
                    Código: {error.code}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProcessingSteps;
