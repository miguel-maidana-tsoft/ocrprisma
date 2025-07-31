import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  File,
  X,
  AlertCircle,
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
      "dropzone-prisma min-h-[280px] flex flex-col items-center justify-center p-8 text-center ";

    if (disabled) {
      className += "opacity-60 cursor-not-allowed ";
    } else if (isDragReject) {
      className += "dropzone-reject ";
    } else if (isDragActive) {
      className += "dropzone-active ";
    }

    return className;
  };

  const currentError = uploadError || error;

  return (
    <div className="w-full">
      <div {...getRootProps()} className={getDropzoneClassName()}>
        <input {...getInputProps()} />

        <div className="space-y-6">
          {/* Icono principal */}
          <div className="mx-auto w-20 h-20 flex items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg">
            {isDragActive ? (
              <Upload className="w-10 h-10 animate-bounce" />
            ) : (
              <File className="w-10 h-10" />
            )}
          </div>

          {/* Texto principal */}
          <div>
            <h3 className="text-2xl font-bold text-gradient-prisma mb-3">
              {isDragActive ? "¡Suelta tu archivo aquí!" : "Sube tu factura"}
            </h3>
            <p className="text-gray-600 font-medium">
              {disabled
                ? "Procesando archivo..."
                : isDragActive
                ? "Suelta el archivo para comenzar el procesamiento"
                : "Arrastra y suelta tu archivo o haz clic para seleccionar"}
            </p>
          </div>

          {/* Opciones de carga */}
          {!disabled && !isDragActive && (
            <div className="grid grid-cols-3 gap-4 mt-8">
              <div className="flex flex-col items-center p-4 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 transition-all cursor-pointer">
                <Camera className="w-8 h-8 text-blue-600 mb-2" />
                <span className="text-sm font-medium text-blue-800">
                  Cámara
                </span>
              </div>
              <div className="flex flex-col items-center p-4 rounded-lg bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 transition-all cursor-pointer">
                <Image className="w-8 h-8 text-green-600 mb-2" />
                <span className="text-sm font-medium text-green-800">
                  Galería
                </span>
              </div>
              <div className="flex flex-col items-center p-4 rounded-lg bg-gradient-to-br from-red-50 to-red-100 hover:from-red-100 hover:to-red-200 transition-all cursor-pointer">
                <FileText className="w-8 h-8 text-red-600 mb-2" />
                <span className="text-sm font-medium text-red-800">PDF</span>
              </div>
            </div>
          )}

          {/* Formatos soportados */}
          {!disabled && !isDragActive && (
            <div className="text-sm text-gray-500 mt-6 space-y-1">
              <p className="font-medium">
                📄 Formatos soportados: JPEG, PNG, GIF, PDF
              </p>
              <p>📏 Tamaño máximo: 50MB</p>
            </div>
          )}
        </div>
      </div>

      {/* Error */}
      {currentError && (
        <div className="mt-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl flex items-start space-x-3 shadow-sm">
          <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-800 font-bold">Error al cargar archivo</p>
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
      return <Image className="w-8 h-8 text-blue-500" />;
    } else if (file.type === "application/pdf") {
      return <FileText className="w-8 h-8 text-red-500" />;
    }
    return <File className="w-8 h-8 text-gray-500" />;
  };

  return (
    <div className="mt-6 data-card animate-scale-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl">
            {getFileIcon()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-lg font-bold text-gray-900 truncate">
              {file.name}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              {fileUtils.formatFileSize(file.size)} •{" "}
              {fileUtils.getFileTypeDisplay(file)}
            </p>
          </div>
          {processing && (
            <div className="flex items-center space-x-3">
              <div className="spinner-prisma w-6 h-6"></div>
              <span className="text-sm font-medium text-blue-600">
                Procesando...
              </span>
            </div>
          )}
        </div>

        {!processing && (
          <button
            onClick={onRemove}
            className="p-2 hover:bg-red-50 rounded-full transition-colors group"
            title="Eliminar archivo"
          >
            <X className="w-5 h-5 text-gray-400 group-hover:text-red-500" />
          </button>
        )}
      </div>

      {processing && (
        <div className="mt-4">
          <div className="progress-prisma">
            <div
              className="progress-prisma-fill animate-pulse-soft"
              style={{ width: "70%" }}
            ></div>
          </div>
          <p className="text-sm text-blue-600 font-medium mt-2 text-center">
            Analizando archivo con IA...
          </p>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
