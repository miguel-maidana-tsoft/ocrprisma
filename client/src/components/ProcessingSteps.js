import React from "react";
import { CheckCircle, Clock, Upload, Search, Zap } from "lucide-react";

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
      "flex items-center p-6 rounded-xl border-2 transition-all duration-300 shadow-sm ";

    switch (status) {
      case "completed":
        return (
          baseClasses +
          "bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 text-green-800"
        );
      case "active":
        return (
          baseClasses +
          "bg-gradient-to-r from-blue-50 to-purple-50 border-blue-300 text-blue-800 shadow-lg transform scale-105"
        );
      case "error":
        return (
          baseClasses +
          "bg-gradient-to-r from-red-50 to-pink-50 border-red-200 text-red-800"
        );
      default:
        return baseClasses + "bg-gray-50 border-gray-200 text-gray-600";
    }
  };

  const getIconClasses = (status) => {
    const baseClasses = "w-8 h-8 flex-shrink-0 ";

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
    <div className="data-card animate-fade-in-up">
      <div className="mb-8">
        <h3 className="text-2xl font-bold text-gradient-prisma mb-3 flex items-center gap-2">
          <Zap className="w-6 h-6 text-blue-600" />
          Progreso del Procesamiento
        </h3>
        <p className="text-gray-600 font-medium">
          Seguimiento en tiempo real del análisis de tu factura con IA
        </p>
      </div>

      <div className="space-y-6">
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
                  <div className="relative p-3 bg-white rounded-xl shadow-sm mr-4">
                    {status === "active" ? (
                      <div className="animate-spin">
                        <Icon className={getIconClasses(status)} />
                      </div>
                    ) : (
                      <Icon className={getIconClasses(status)} />
                    )}
                  </div>

                  {/* Contenido */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-lg font-bold">{step.title}</h4>
                      {step.duration && (
                        <span className="badge-info text-xs px-2 py-1">
                          {step.duration}
                        </span>
                      )}
                    </div>
                    <p className="text-sm opacity-90 mb-3">
                      {progress[step.id]?.message || step.description}
                    </p>

                    {/* Barra de progreso */}
                    {status === "active" && stepProgress > 0 && (
                      <div className="progress-prisma">
                        <div
                          className="progress-prisma-fill"
                          style={{ width: `${stepProgress}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Estado visual */}
                  <div className="ml-4 flex-shrink-0">
                    {status === "completed" && (
                      <div className="badge-success p-2 rounded-full">
                        <CheckCircle className="w-6 h-6" />
                      </div>
                    )}
                    {status === "active" && (
                      <div className="spinner-prisma w-6 h-6" />
                    )}
                    {status === "error" && (
                      <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-white text-lg font-bold">!</span>
                      </div>
                    )}
                    {status === "pending" && (
                      <Clock className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* Conector */}
              {!isLast && (
                <div className="flex justify-center py-3">
                  <div
                    className={`w-1 h-8 rounded-full ${
                      status === "completed"
                        ? "bg-gradient-to-b from-green-300 to-green-500"
                        : "bg-gray-200"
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
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700 font-medium">
                  Tiempo estimado total:
                </span>
              </div>
              <span className="font-bold text-blue-700 text-lg">
                ~5-10 segundos
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200 rounded-xl p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white text-xl font-bold">!</span>
                </div>
              </div>
              <div className="flex-1">
                <h4 className="text-red-800 font-bold text-lg mb-2">
                  Error en el procesamiento
                </h4>
                <p className="text-red-700 font-medium mb-2">
                  {error.message || "Ocurrió un error inesperado"}
                </p>
                {error.code && (
                  <p className="text-red-600 text-sm font-mono bg-red-100 px-2 py-1 rounded">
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
