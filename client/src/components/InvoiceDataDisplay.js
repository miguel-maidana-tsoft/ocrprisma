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
}) => {
  const [editMode, setEditMode] = useState(false);
  const [editedData, setEditedData] = useState({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (invoiceData) {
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
    if (confidence >= 80) return "text-green-600 bg-green-50";
    if (confidence >= 60) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  const getConfidenceText = (confidence) => {
    if (confidence >= 80) return "Alta confianza";
    if (confidence >= 60) return "Confianza media";
    return "Baja confianza";
  };

  if (!invoiceData) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="text-center text-gray-500">
          <CreditCard className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>Los datos extraídos aparecerán aquí</p>
        </div>
      </div>
    );
  }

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
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Datos Extraídos</h3>
            {invoiceData.confidence !== undefined && (
              <div className="flex items-center mt-2">
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(
                    invoiceData.confidence
                  )}`}
                >
                  {getConfidenceText(invoiceData.confidence)} (
                  {invoiceData.confidence}%)
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {editMode ? (
              <>
                <button
                  onClick={handleCancel}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  title="Cancelar"
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  onClick={handleSave}
                  disabled={!hasChanges}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50"
                  title="Guardar cambios"
                >
                  <Save className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditMode(true)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                title="Editar datos"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {processing && (
          <div className="flex items-center justify-center py-8">
            <div className="spinner"></div>
            <span className="ml-3 text-gray-600">Procesando datos...</span>
          </div>
        )}

        {!processing && (
          <div className="space-y-4">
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center space-x-2">
                      <Icon className="w-4 h-4 text-gray-500" />
                      <span>{field.label}</span>
                      {hasError && (
                        <AlertTriangle className="w-4 h-4 text-red-500" />
                      )}
                      {!hasError && hasWarning && (
                        <AlertTriangle className="w-4 h-4 text-yellow-500" />
                      )}
                      {hasValue && !hasError && !hasWarning && (
                        <CheckCircle className="w-4 h-4 text-green-500" />
                      )}
                    </div>
                  </label>

                  <div className="relative">
                    {field.prefix && (
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-500 text-sm">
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
                          w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors
                          ${field.prefix ? "pl-8" : ""}
                          ${
                            hasError
                              ? "border-red-300 bg-red-50"
                              : "border-gray-300"
                          }
                        `}
                      />
                    ) : (
                      <div
                        className={`
                        w-full px-3 py-2 border rounded-lg min-h-[42px] flex items-center
                        ${field.prefix ? "pl-8" : ""}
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
                            className={`font-medium ${
                              hasError ? "text-red-800" : "text-gray-900"
                            }`}
                          >
                            {field.value}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic">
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
                      <p
                        key={index}
                        className="mt-1 text-sm text-red-600 flex items-center"
                      >
                        <AlertTriangle className="w-4 h-4 mr-1" />
                        {error}
                      </p>
                    ))}

                  {validationResult?.warnings
                    ?.filter((warning) =>
                      warning.toLowerCase().includes(field.label.toLowerCase())
                    )
                    .map((warning, index) => (
                      <p
                        key={index}
                        className="mt-1 text-sm text-yellow-600 flex items-center"
                      >
                        <AlertTriangle className="w-4 h-4 mr-1" />
                        {warning}
                      </p>
                    ))}
                </div>
              );
            })}
          </div>
        )}

        {/* Estadísticas */}
        {!processing && invoiceData && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Campos detectados:</span>
                <span className="ml-2 font-medium">
                  {
                    fields.filter((f) => f.value && f.value.trim() !== "")
                      .length
                  }
                  /{fields.length}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Estado:</span>
                <span
                  className={`ml-2 font-medium ${
                    validationResult?.valid ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {validationResult?.valid ? "Válido" : "Requiere revisión"}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoiceDataDisplay;
