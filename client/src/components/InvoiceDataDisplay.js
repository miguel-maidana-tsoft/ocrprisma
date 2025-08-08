import React, { useState, useEffect } from "react";
import {
  Building2,
  CreditCard,
  Calendar,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  Edit3,
  Save,
  X,
} from "lucide-react";

const InvoiceDataDisplay = ({
  invoiceData,
  onDataChange,
  onValidate,
  processing = false,
  validationResult = null,
  showDetails = false,
}) => {
  const [editMode, setEditMode] = useState(false);
  const [editedData, setEditedData] = useState({});
  const [hasChanges, setHasChanges] = useState(false);

  console.log("📋 InvoiceDataDisplay props:", {
    invoiceData,
    validationResult,
    showDetails,
  });
  console.log(
    "📋 InvoiceData type:",
    typeof invoiceData,
    "value:",
    invoiceData
  );
  console.log("📋 InvoiceData truthy check:", !!invoiceData);

  useEffect(() => {
    if (invoiceData) {
      console.log("📝 Setting edited data from:", invoiceData);
      setEditedData({
        empresa: invoiceData.empresa || "",
        codigo_pago: invoiceData.codigo_pago || "",
        monto: invoiceData.monto || "",
        vencimiento: invoiceData.vencimiento || "",
      });
    }
  }, [invoiceData]);

  const handleInputChange = (field, value) => {
    setEditedData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    onDataChange(editedData);
    setEditMode(false);
    setHasChanges(false);
    if (onValidate) {
      onValidate(editedData);
    }
  };

  const handleCancel = () => {
    setEditedData({
      empresa: invoiceData.empresa || "",
      codigo_pago: invoiceData.codigo_pago || "",
      monto: invoiceData.monto || "",
      vencimiento: invoiceData.vencimiento || "",
    });
    setEditMode(false);
    setHasChanges(false);
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return "badge-success";
    if (confidence >= 60) return "badge-warning";
    return "badge-warning";
  };

  const getConfidenceText = (confidence) => {
    if (confidence >= 80) return "Alta confianza";
    if (confidence >= 60) return "Confianza media";
    return "Baja confianza";
  };

  if (!invoiceData) {
    console.log(
      "❌ InvoiceDataDisplay: No data to display, invoiceData is:",
      invoiceData
    );
    return (
      <div className="data-card text-center animate-fade-in-up">
        <div className="py-12">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center">
            <CreditCard className="w-10 h-10 text-blue-500" />
          </div>
          <h3 className="text-xl font-bold text-gradient-prisma mb-2">
            Esperando datos...
          </h3>
          <p className="text-gray-600 font-medium">
            Los datos extraídos aparecerán aquí automáticamente
          </p>
        </div>
      </div>
    );
  }

  console.log("✅ InvoiceDataDisplay: Rendering data for:", invoiceData);

  const fields = [
    {
      key: "empresa",
      label: "Empresa",
      icon: Building2,
      value: editMode ? editedData.empresa : invoiceData.empresa,
      placeholder: "Ej: AYSA, EDESUR, MOVISTAR",
    },
    {
      key: "codigo_pago",
      label: "Código de Pago",
      icon: CreditCard,
      value: editMode ? editedData.codigo_pago : invoiceData.codigo_pago,
      placeholder: "Ej: 123456789012",
    },
    {
      key: "monto",
      label: "Monto",
      icon: DollarSign,
      value: editMode ? editedData.monto : invoiceData.monto,
      placeholder: "Ej: 1500.00",
      prefix: "$",
    },
    {
      key: "vencimiento",
      label: "Fecha de Vencimiento",
      icon: Calendar,
      value: editMode ? editedData.vencimiento : invoiceData.vencimiento,
      placeholder: "2025-12-31",
      type: "date",
    },
  ];

  return (
    <div className="data-card overflow-hidden animate-scale-in">
      {/* Header PRISMA */}
      <div className="prisma-header">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <CreditCard className="w-6 h-6" />
              Datos Extraídos{" "}
              {invoiceData.procesamiento_version && (
                <span className="text-sm opacity-75">
                  ({invoiceData.procesamiento_version})
                </span>
              )}
            </h3>
            {invoiceData.confidence !== undefined && (
              <div className="flex items-center">
                <span
                  className={`badge-prisma ${getConfidenceColor(
                    invoiceData.confidence
                  )} text-white bg-white bg-opacity-20`}
                >
                  {getConfidenceText(invoiceData.confidence)} (
                  {invoiceData.confidence}%)
                </span>
                {invoiceData.procesamiento_tiempo && (
                  <span className="ml-2 text-sm opacity-75">
                    Procesado en {invoiceData.procesamiento_tiempo}ms
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {editMode ? (
              <>
                <button
                  onClick={handleCancel}
                  className="btn-prisma btn-prisma-secondary text-sm"
                  title="Cancelar"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Cancelar</span>
                </button>
                <button
                  onClick={handleSave}
                  disabled={!hasChanges}
                  className="btn-prisma btn-prisma-primary text-sm disabled:opacity-50"
                  title="Guardar cambios"
                >
                  <Save className="w-4 h-4" />
                  <span className="hidden sm:inline">Guardar</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditMode(true)}
                className="btn-prisma btn-prisma-secondary text-sm"
                title="Editar datos"
              >
                <Edit3 className="w-4 h-4" />
                <span className="hidden sm:inline">Editar</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {processing && (
          <div className="flex items-center justify-center py-12">
            <div className="spinner-prisma"></div>
            <span className="ml-4 text-gray-600 font-medium">
              Procesando datos con IA...
            </span>
          </div>
        )}

        {!processing && (
          <div className="space-y-6">
            {fields.map((field) => {
              const Icon = field.icon;
              const hasValue = field.value && field.value.trim() !== "";
              const hasError = validationResult?.errors?.some((error) =>
                error.toLowerCase().includes(field.label.toLowerCase())
              );
              const hasWarning = validationResult?.warnings?.some((warning) =>
                warning.toLowerCase().includes(field.label.toLowerCase())
              );

              return (
                <div key={field.key} className="group">
                  <label className="block text-sm font-bold text-gray-700 mb-3">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg">
                        <Icon className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="text-lg">{field.label}</span>
                      {hasError && (
                        <div className="badge-warning p-1 rounded-full">
                          <AlertTriangle className="w-4 h-4" />
                        </div>
                      )}
                      {!hasError && hasWarning && (
                        <div className="badge-warning p-1 rounded-full">
                          <AlertTriangle className="w-4 h-4" />
                        </div>
                      )}
                      {hasValue && !hasError && !hasWarning && (
                        <div className="badge-success p-1 rounded-full">
                          <CheckCircle className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  </label>

                  <div className="relative">
                    {field.prefix && (
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                        <span className="text-gray-500 font-bold text-lg">
                          {field.prefix}
                        </span>
                      </div>
                    )}

                    {editMode ? (
                      <input
                        type={field.type || "text"}
                        value={field.value}
                        onChange={(e) =>
                          handleInputChange(field.key, e.target.value)
                        }
                        placeholder={field.placeholder}
                        className={`
                          w-full px-4 py-3 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium text-lg
                          ${field.prefix ? "pl-12" : ""}
                          ${
                            hasError
                              ? "border-red-300 bg-red-50"
                              : "border-gray-300 bg-white"
                          }
                        `}
                      />
                    ) : (
                      <div
                        className={`
                        w-full px-4 py-3 border-2 rounded-xl min-h-[52px] flex items-center transition-all
                        ${field.prefix ? "pl-12" : ""}
                        ${
                          hasError
                            ? "border-red-300 bg-red-50"
                            : hasValue
                            ? "border-green-300 bg-green-50"
                            : "border-gray-300 bg-gray-50"
                        }
                      `}
                      >
                        {hasValue ? (
                          <span
                            className={`font-bold text-lg ${
                              hasError ? "text-red-800" : "text-gray-900"
                            }`}
                          >
                            {field.value}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic font-medium">
                            No detectado
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Mensajes de validación */}
                  {validationResult?.errors
                    ?.filter((error) =>
                      error.toLowerCase().includes(field.label.toLowerCase())
                    )
                    .map((error, index) => (
                      <div
                        key={index}
                        className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg"
                      >
                        <p className="text-sm text-red-700 flex items-center font-medium">
                          <AlertTriangle className="w-4 h-4 mr-2" />
                          {error}
                        </p>
                      </div>
                    ))}

                  {validationResult?.warnings
                    ?.filter((warning) =>
                      warning.toLowerCase().includes(field.label.toLowerCase())
                    )
                    .map((warning, index) => (
                      <div
                        key={index}
                        className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                      >
                        <p className="text-sm text-yellow-700 flex items-center font-medium">
                          <AlertTriangle className="w-4 h-4 mr-2" />
                          {warning}
                        </p>
                      </div>
                    ))}
                </div>
              );
            })}
          </div>
        )}

        {/* Estadísticas PRISMA */}
        {!processing && invoiceData && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
              <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-blue-600" />
                Resumen de Extracción
              </h4>
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <span className="text-gray-600 font-medium">
                    Campos detectados:
                  </span>
                  <span className="font-bold text-lg text-blue-600">
                    {
                      fields.filter((f) => f.value && f.value.trim() !== "")
                        .length
                    }
                    /{fields.length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceDataDisplay;
