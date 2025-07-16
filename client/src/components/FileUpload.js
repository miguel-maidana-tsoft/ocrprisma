import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  File,
  X,
  AlertCircle,
  CheckCircle,
  Camera,
  Image,
  FileText,
} from "lucide-react";
import { fileUtils } from "../services/api";

const FileUpload = ({ onFileSelect, disabled = false, error = null }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const onDrop = useCallback(
    (acceptedFiles, rejectedFiles) => {
      setUploadError(null);
      setIsDragActive(false);

      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        if (rejection.errors.some((e) => e.code === "file-too-large")) {
          setUploadError("El archivo es demasiado grande. Máximo 50MB.");
        } else if (
          rejection.errors.some((e) => e.code === "file-invalid-type")
        ) {
          setUploadError(
            "Tipo de archivo no soportado. Solo se permiten imágenes y PDF."
          );
        } else {
          setUploadError("Error al cargar el archivo.");
        }
        return;
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        try {
          fileUtils.validateFile(file);
          onFileSelect(file);
        } catch (error) {
          setUploadError(error.message);
        }
      }
    },
    [onFileSelect]
  );

  const onDragEnter = useCallback(() => {
    setIsDragActive(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setIsDragActive(false);
  }, []);

  const { getRootProps, getInputProps, isDragReject } = useDropzone({
    onDrop,
    onDragEnter,
    onDragLeave,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/gif": [".gif"],
      "application/pdf": [".pdf"],
    },
    maxSize: 50 * 1024 * 1024, // 50MB
    multiple: false,
    disabled,
  });

  const getDropzoneClassName = () => {
    let className =
      "border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 cursor-pointer min-h-[280px] flex flex-col items-center justify-center ";

    if (disabled) {
      className += "border-gray-200 bg-gray-50 cursor-not-allowed ";
    } else if (isDragReject) {
      className += "border-red-400 bg-red-50 dropzone-reject ";
    } else if (isDragActive) {
      className += "border-blue-400 bg-blue-50 dropzone-active ";
    } else {
      className +=
        "border-gray-300 bg-white hover:border-blue-400 hover:bg-blue-50 ";
    }

    return className;
  };

  const currentError = uploadError || error;

  return (
    <div className="w-full">
      <div {...getRootProps()} className={getDropzoneClassName()}>
        <input {...getInputProps()} />

        <div className="space-y-4">
          {/* Icono principal */}
          <div className="mx-auto w-16 h-16 flex items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white">
            {isDragActive ? (
              <Upload className="w-8 h-8 animate-bounce" />
            ) : (
              <File className="w-8 h-8" />
            )}
          </div>

          {/* Texto principal */}
          <div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {isDragActive ? "¡Suelta tu archivo aquí!" : "Sube tu factura"}
            </h3>
            <p className="text-gray-600 text-sm">
              {disabled
                ? "Procesando archivo..."
                : isDragActive
                ? "Suelta el archivo para comenzar el procesamiento"
                : "Arrastra y suelta tu archivo o haz clic para seleccionar"}
            </p>
          </div>

          {/* Opciones de carga */}
          {!disabled && !isDragActive && (
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="flex flex-col items-center p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                <Camera className="w-6 h-6 text-blue-500 mb-2" />
                <span className="text-xs text-gray-600">Cámara</span>
              </div>
              <div className="flex flex-col items-center p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                <Image className="w-6 h-6 text-green-500 mb-2" />
                <span className="text-xs text-gray-600">Galería</span>
              </div>
              <div className="flex flex-col items-center p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                <FileText className="w-6 h-6 text-red-500 mb-2" />
                <span className="text-xs text-gray-600">PDF</span>
              </div>
            </div>
          )}

          {/* Formatos soportados */}
          {!disabled && !isDragActive && (
            <div className="text-xs text-gray-500 mt-4">
              <p>Formatos soportados: JPEG, PNG, GIF, PDF</p>
              <p>Tamaño máximo: 50MB</p>
            </div>
          )}
        </div>
      </div>

      {/* Error */}
      {currentError && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-800 font-medium">Error al cargar archivo</p>
            <p className="text-red-600 text-sm mt-1">{currentError}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export const FilePreview = ({ file, onRemove, processing = false }) => {
  if (!file) return null;

  const getFileIcon = () => {
    if (file.type.startsWith("image/")) {
      return <Image className="w-6 h-6 text-blue-500" />;
    } else if (file.type === "application/pdf") {
      return <FileText className="w-6 h-6 text-red-500" />;
    }
    return <File className="w-6 h-6 text-gray-500" />;
  };

  return (
    <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {getFileIcon()}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {file.name}
            </p>
            <p className="text-xs text-gray-500">
              {fileUtils.formatFileSize(file.size)} •{" "}
              {fileUtils.getFileTypeDisplay(file)}
            </p>
          </div>
          {processing && (
            <div className="flex items-center space-x-2">
              <div className="spinner w-4 h-4"></div>
              <span className="text-sm text-blue-600">Procesando...</span>
            </div>
          )}
        </div>

        {!processing && (
          <button
            onClick={onRemove}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            title="Eliminar archivo"
          >
            <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
          </button>
        )}
      </div>

      {processing && (
        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full animate-pulse"
              style={{ width: "70%" }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
