# 📄 PRISMA OCR - API Comercial de Procesamiento de Facturas

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.x-blue.svg)](https://expressjs.com/)
[![Tesseract](https://img.shields.io/badge/Tesseract-5.x-orange.svg)](https://tesseract-ocr.github.io/)
[![SQLite](https://img.shields.io/badge/SQLite-3.x-lightblue.svg)](https://sqlite.org/)
[![Swagger](https://img.shields.io/badge/API-Swagger-green.svg)](https://swagger.io/)

> **API REST profesional** para procesamiento automático de facturas de servicios públicos usando **OCR avanzado con IA**. Extrae datos estructurados de facturas de Edesur, Aysa, Metrogas, Telecom y más empresas argentinas.

## 🚀 Características Principales

- **🤖 OCR Inteligente**: Procesamiento avanzado con Tesseract + IA para máxima precisión
- **Multi-empresa**: Soporte para 10+ empresas de servicios públicos argentinas
- **📊 API REST Completa**: 5 endpoints documentados con Swagger UI interactivo
- **🔐 Autenticación Robusta**: Sistema de API Keys con validación
- **📁 Multi-formato**: Soporte para JPG, PNG, WEBP, TIFF, PDF (hasta 50MB)
- **💾 Base de Datos**: SQLite integrada con información de empresas
- **Logging Avanzado**: Sistema completo de monitoreo y debugging
- **⚡ Alto Rendimiento**: Procesamiento optimizado con limpieza automática

## 📋 Tabla de Contenidos

- [🎯 Inicio Rápido](#-inicio-rápido)
- [📚 Documentación API](#-documentación-api)
- [🛠️ Instalación Completa](#️-instalación-completa)
- [🏗️ Arquitectura](#️-arquitectura)
- [🔧 Configuración](#-configuración)
- [💼 Uso Comercial](#-uso-comercial)
- [🧪 Testing](#-testing)
- [🐛 Troubleshooting](#-troubleshooting)
- [📞 Soporte](#-soporte)

## 🎯 Inicio Rápido

### ⚡ Demo en 3 minutos

```bash
# 1. Clonar y instalar
git clone <repository-url>
cd OCRPRISMA
npm run install-all

# 2. Iniciar servicios
npm run dev

# 3. Abrir Swagger UI
# http://localhost:5002/api/commercial/docs/
```

### 🔑 Primera Prueba

1. **Abrir Swagger UI**: `http://localhost:5002/api/commercial/docs/`
2. **Configurar API Key**: Usar `PRISMA_DEMO_2025`
3. **Probar Health Check**: `GET /api/commercial/health`
4. **Procesar Factura**: `POST /api/commercial/ocr-process`

## 📚 Documentación API

### 🌐 Swagger UI Interactivo

- **URL**: `http://localhost:5002/api/commercial/docs/`
- **Descripción**: Documentación completa con testing en vivo
- **Autenticación**: API Key en header `X-API-Key`

### 📖 Endpoints Principales

| Método | Endpoint       | Descripción                     | Autenticación |
| ------ | -------------- | ------------------------------- | ------------- |
| `GET`  | `/health`      | Health check del servicio       | API Key       |
| `GET`  | `/info`        | Información del servicio        | API Key       |
| `GET`  | `/empresas`    | Lista empresas soportadas       | API Key       |
| `POST` | `/ocr-process` | **Principal**: Procesar factura | API Key       |
| `POST` | `/test-upload` | Testing de upload de archivos   | API Key       |

### 🔐 API Keys Disponibles

```bash
# Desarrollo y Testing
PRISMA_DEMO_2025      # Demo general
CLIENTE_TEST_KEY      # Testing de clientes
POSTMAN_TEST_KEY      # Testing con Postman
```

### 📄 Ejemplo de Respuesta OCR

```json
{
  "id_cliente": "01234670",
  "sigla_empresa": "ESUR",
  "nombre_empresa": "Edesur",
  "monto_pagar": "29802.92",
  "fecha_vencimiento": "2025-07-25",
  "_metadata": {
    "procesamiento_tiempo_ms": 2543,
    "archivo_procesado": "factura.jpg",
    "tamaño_archivo_bytes": 172000,
    "api_key_usado": "PRISMA_DEMO_2025",
    "timestamp": "2025-08-08T19:30:00.000Z"
  }
}
```

## 🛠️ Instalación Completa

### 📋 Requisitos del Sistema

```bash
# Software Requerido
Node.js >= 18.0.0
npm >= 9.0.0
Git
Windows 10/11 (recomendado)

# Dependencias Externas
Tesseract OCR 5.x
Poppler Utils (para PDFs)
ImageMagick (opcional)
```

### � Instalación Paso a Paso

1. **Clonar Repositorio**

```bash
git clone <repository-url>
cd OCRPRISMA
```

2. **Instalar Dependencias**

```bash
# Instalar todas las dependencias (cliente + servidor)
npm run install-all

# O instalar por separado
cd server && npm install
cd ../client && npm install
```

3. **Configurar Tesseract**

```bash
# El sistema usa Tesseract para OCR
# Debe estar instalado en el sistema
# Archivos de idioma incluidos: eng.traineddata, spa.traineddata
```

4. **Configurar Poppler (para PDFs)**

```bash
# Para procesar PDFs, se requiere poppler
# Windows: Descargar poppler-utils
# Configurar PATH o ubicar en C:\poppler\
```

5. **Inicializar Base de Datos**

```bash
# La base de datos SQLite se crea automáticamente
# Incluye 10 empresas argentinas pre-cargadas
cd server && npm run dev  # Inicializa automáticamente
```

### 🚀 Iniciar Servicios

```bash
# Desarrollo (con hot-reload)
npm run dev

# Producción
npm run start

# Solo servidor
cd server && npm run dev

# Solo cliente
cd client && npm start
```

### 🌐 URLs de Acceso

```bash
# API REST
http://localhost:5002/api/commercial/

# Swagger UI
http://localhost:5002/api/commercial/docs/

# Cliente React (opcional)
http://localhost:3000/
```

---

**🚀 ¡Comienza a procesar facturas en minutos!**

[📖 Guía de Instalación](./docs/INSTALLATION.md) | [🔧 API Reference](./docs/API.md) | [🏗️ Arquitectura](./docs/ARCHITECTURE.md)
