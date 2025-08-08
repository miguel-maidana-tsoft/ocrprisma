# 🏗️ Arquitectura Técnica - PRISMA OCR

Esta documentación explica **"lo que pasa por detrás"** del sistema PRISMA OCR, detallando cada componente, flujo de datos y proceso interno.

## 📋 Índice

- [🎯 Visión General](#-visión-general)
- [🔧 Stack Tecnológico Detallado](#-stack-tecnológico-detallado)
- [📊 Flujo de Procesamiento Completo](#-flujo-de-procesamiento-completo)
- [🗂️ Arquitectura de Componentes](#️-arquitectura-de-componentes)
- [💾 Gestión de Datos](#-gestión-de-datos)
- [🔍 Procesamiento OCR Interno](#-procesamiento-ocr-interno)
- [🤖 Sistema de IA para Empresas](#-sistema-de-ia-para-empresas)
- [🔒 Seguridad y Autenticación](#-seguridad-y-autenticación)
- [⚡ Optimizaciones y Performance](#-optimizaciones-y-performance)
- [🐛 Logging y Monitoreo](#-logging-y-monitoreo)

---

## 🎯 Visión General

### Arquitectura de Alto Nivel

```
🌐 Internet/Cliente
        │
        ▼
┌─────────────────┐
│   Load Balancer │ (Nginx/Proxy)
│   (Opcional)    │
└─────────────────┘
        │
        ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  React Client   │    │  Express.js     │    │   OCR Engine    │
│   (Frontend)    │◄──►│   REST API      │◄──►│   (Tesseract)   │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │                        │
                                ▼                        ▼
                    ┌─────────────────┐        ┌─────────────────┐
                    │   SQLite DB     │        │  File System    │
                    │   (Empresas)    │        │   (Uploads)     │
                    └─────────────────┘        └─────────────────┘
```

### Principios de Diseño

- **🔌 API-First**: Diseñado como API REST independiente
- **⚡ Stateless**: Cada request es independiente
- **📁 Event-Driven**: Procesamiento asíncrono de archivos
- **🔧 Modular**: Componentes intercambiables
- **📊 Observable**: Logging detallado en cada etapa
- **🛡️ Secure**: Autenticación y validación en múltiples niveles

---

## 🔧 Stack Tecnológico Detallado

### Backend (Node.js)

```javascript
// Dependencias principales y su propósito
{
  "express": "4.x",           // Web framework
  "multer": "1.x",            // File upload handling  
  "tesseract.js": "4.x",     // OCR engine
  "sqlite3": "5.x",          // Database
  "sharp": "0.32.x",         // Image processing
  "pdf2pic": "2.x",          // PDF to image conversion
  "swagger-ui-express": "4.x", // API documentation
  "cors": "2.x",             // Cross-origin requests
  "helmet": "7.x",           // Security headers
  "express-rate-limit": "6.x", // Rate limiting
  "fs-extra": "11.x",        // Enhanced file operations
  "uuid": "9.x"              // Unique identifiers
}
```

### Dependencias del Sistema

```bash
# OCR Engine
Tesseract 5.x
├── eng.traineddata (Inglés)
├── spa.traineddata (Español)
└── tessdata/ (Configuración)

# PDF Processing  
Poppler Utils
├── pdftoppm (PDF to PNG)
├── pdfinfo (PDF metadata)
└── pdftotext (Text extraction)

# Image Processing
Sharp (Node.js binding)
├── libvips (C library)
├── WebP support
├── PNG/JPEG optimization
└── Format conversion
```

---

## 📊 Flujo de Procesamiento Completo

### 1. 📤 Request Inicial

```javascript
// Swagger UI o Cliente → Express Server
POST /api/commercial/ocr-process
Headers: {
  'X-API-Key': 'PRISMA_DEMO_2025',
  'Content-Type': 'multipart/form-data'
}
Body: FormData con archivo 'invoice'
```

### 2. 🔐 Middleware Chain

```javascript
// server/routes/commercial.js - Secuencia de middlewares
┌─────────────────────┐
│ 1. authenticateAPIKey │ ── Valida API Key
└─────────────────────┘
           │
           ▼
┌─────────────────────┐
│ 2. upload.single()   │ ── Procesa upload con Multer
└─────────────────────┘
           │
           ▼
┌─────────────────────┐
│ 3. fileFilter()      │ ── Valida tipo MIME
└─────────────────────┘
           │
           ▼
┌─────────────────────┐
│ 4. Main Handler      │ ── Procesa OCR
└─────────────────────┘
```

### 3. 📁 Procesamiento de Archivo

```javascript
// Flujo interno de Multer
const multer = require('multer');

// 1. Configuración de almacenamiento
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Crear directorio si no existe
    const uploadDir = path.join(__dirname, "../uploads");
    fs.ensureDirSync(uploadDir);
    cb(null, uploadDir);
  },
  
  filename: (req, file, cb) => {
    // Generar nombre único
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const newFilename = "commercial-" + uniqueSuffix + path.extname(file.originalname);
    cb(null, newFilename);
  }
});

// 2. Validación de archivos
const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    "image/jpeg", "image/png", "image/webp", 
    "image/tiff", "application/pdf"
  ];
  
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Tipo no soportado: ${file.mimetype}`), false);
  }
};
```

### 4. 🤖 Inicialización OCR Service

```javascript
// server/services/ocrServiceEnhanced.js
class OCRServiceEnhanced {
  async initialize() {
    console.log("🚀 Inicializando OCR Service Enhanced...");
    
    // 1. Inicializar servicio de empresas
    this.empresaService = new EmpresaService();
    await this.empresaService.initialize();
    
    // 2. Configurar Tesseract
    this.workerOptions = {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      }
    };
    
    // 3. Validar dependencias del sistema
    await this.validateSystemDependencies();
    
    console.log("✅ OCR Service Enhanced inicializado correctamente");
  }
}
```

### 5. 📄 Detección de Tipo de Archivo

```javascript
// Lógica de detección de formato
async processImageEnhanced(filePath) {
  console.log(`🔍 Iniciando procesamiento OCR para: ${filePath}`);
  
  // Detectar tipo de archivo por extensión y content
  const fileExtension = path.extname(filePath).toLowerCase();
  const fileStats = fs.statSync(filePath);
  
  if (fileExtension === '.pdf') {
    console.log("📄 Detectado archivo PDF, usando procesamiento especial...");
    return await this.processPDF(filePath);
  } else {
    console.log("🖼️ Detectado archivo de imagen, procesando directamente...");
    return await this.processImage(filePath);
  }
}
```

### 6. 🔄 Procesamiento PDF → Imagen

```javascript
// server/services/ocrServiceEnhanced.js - Conversión PDF
async processPDF(pdfPath) {
  console.log(`📋 Procesando PDF: ${pdfPath}`);
  
  const outputBaseName = pdfPath.replace(/\.pdf$/i, '');
  const popplerPath = 'C:\\poppler\\poppler-24.08.0\\Library\\bin\\pdftoppm.exe';
  
  // 1. Comando pdftoppm
  const command = `"${popplerPath}" -png -r 100 -f 1 -l 1 -cropbox "${pdfPath}" "${outputBaseName}"`;
  
  // 2. Ejecutar conversión
  console.log(`🔄 Convirtiendo PDF a imágenes con pdftoppm...`);
  await execAsync(command);
  
  // 3. Procesar primera página
  const imagePath = `${outputBaseName}-1.png`;
  console.log(`🔍 Procesando página 1: ${path.basename(imagePath)}`);
  
  // 4. Procesar imagen resultante
  return await this.processImage(imagePath);
}
```

### 7. 🖼️ Preprocesamiento de Imagen

```javascript
// Mejora de calidad de imagen con Sharp
async preprocessImage(imagePath) {
  console.log("🖼️ Preprocesando imagen para mejorar OCR...");
  
  const image = sharp(imagePath);
  const metadata = await image.metadata();
  
  console.log(`📏 Imagen original: ${metadata.width}x${metadata.height}, formato: ${metadata.format}`);
  
  // Análisis de calidad
  const quality = this.analyzeImageQuality(metadata);
  console.log(`🔍 Análisis de calidad:`, quality);
  
  // Aplicar mejoras según necesidad
  let processedImage = image;
  
  if (quality.isLowRes) {
    // Aumentar resolución
    processedImage = processedImage.resize(
      Math.max(1200, metadata.width * 2),
      Math.max(1600, metadata.height * 2),
      { kernel: sharp.kernel.lanczos3 }
    );
  }
  
  if (quality.isLowContrast) {
    // Mejorar contraste
    processedImage = processedImage
      .normalize()
      .linear(1.2, -(128 * 0.2));
  }
  
  // Convertir a PNG optimizado para OCR
  const outputPath = imagePath.replace(/\.[^.]+$/, '_processed.png');
  await processedImage
    .png({ quality: 100, compressionLevel: 0 })
    .toFile(outputPath);
    
  const outputStats = fs.statSync(outputPath);
  console.log(`📊 Tamaño archivo procesado: ${(outputStats.size / 1024 / 1024).toFixed(2)} MB`);
  
  return outputPath;
}
```

### 8. 🔍 Extracción de Texto OCR

```javascript
// Configuración y ejecución de Tesseract
async performOCR(imagePath) {
  console.log("🤖 Ejecutando OCR con configuración estándar...");
  
  const worker = await Tesseract.createWorker(this.workerOptions);
  
  try {
    // 1. Inicializar worker
    await worker.loadLanguage('spa+eng');
    await worker.initialize('spa+eng');
    
    // 2. Configurar parámetros OCR
    await worker.setParameters({
      'tessedit_char_whitelist': 
        'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789áéíóúñÁÉÍÓÚÑ.,:-/$() ',
      'tessedit_pageseg_mode': Tesseract.PSM.AUTO,
      'preserve_interword_spaces': '1'
    });
    
    // 3. Reconocer texto
    const result = await worker.recognize(imagePath);
    const confidence = result.data.confidence;
    const text = result.data.text;
    
    console.log(`📄 Texto extraído (confianza: ${Math.round(confidence)}%): ${text.substring(0, 200)}...`);
    
    return { text, confidence };
    
  } finally {
    await worker.terminate();
  }
}
```

### 9. 🧠 Extracción Inteligente de Datos

```javascript
// server/services/ocrServiceEnhanced.js - IA para datos
extractInvoiceData(text) {
  console.log("🤖 Extrayendo datos de factura...");
  
  // 1. Detectar empresa
  const empresa = this.detectCompany(text);
  console.log(`🏢 Empresa detectada: ${empresa || 'No detectada'}`);
  
  // 2. Extraer código de pago
  const codigoPago = this.extractPaymentCode(text, empresa);
  console.log(`🔢 Código encontrado: ${codigoPago || 'No encontrado'}`);
  
  // 3. Extraer monto
  const monto = this.extractAmount(text, empresa);
  console.log(`💰 Monto encontrado: ${monto || 'No encontrado'}`);
  
  // 4. Extraer fecha de vencimiento  
  const vencimiento = this.extractDueDate(text);
  console.log(`📅 Fecha de vencimiento: ${vencimiento || 'No encontrada'}`);
  
  return {
    empresa,
    codigo_pago: codigoPago,
    monto,
    vencimiento,
    confidence: this.calculateOverallConfidence(empresa, codigoPago, monto, vencimiento)
  };
}
```

### 10. 🏢 Identificación de Empresa con IA

```javascript
// Sistema de detección de empresas
detectCompany(text) {
  console.log("🔍 Analizando texto para detectar empresa...");
  console.log(`📄 Texto para análisis (primeros 500 caracteres): ${text.substring(0, 500)}`);
  
  // Patrones específicos por empresa
  const patterns = {
    'EDESUR': [
      /EDESUR/gi,
      /Empresa\s+Distribuidora\s+Sur/gi,
      /EDESUR\s*S\.?A\.?/gi
    ],
    'AYSA': [
      /AYSA/gi,
      /Agua\s+y\s+Saneamientos\s+Argentinos/gi
    ],
    'METROGAS': [
      /METROGAS/gi,
      /Metro\s?gas/gi
    ]
  };
  
  // Buscar patrones
  for (const [empresa, regexList] of Object.entries(patterns)) {
    for (const regex of regexList) {
      if (regex.test(text)) {
        console.log(`🏢 Empresa detectada: ${empresa} (patrón: ${regex})`);
        return empresa;
      }
    }
  }
  
  // Fallback: detectar por patrones genéricos
  if (/electricidad|energía|kwh/gi.test(text)) {
    console.log("🔌 Detectado servicio de electricidad, podría ser EDESUR");
    return 'EDESUR';
  }
  
  console.log("⚠️ No se detectó empresa conocida");
  return null;
}
```

### 11. 💰 Extracción de Montos

```javascript
// Lógica avanzada para extraer montos
extractAmount(text, empresa) {
  console.log("🔍 Buscando monto a pagar...");
  
  // Normalizar texto para búsqueda
  const normalizedText = text.replace(/\s+/g, ' ');
  
  // Patrones de búsqueda por contexto
  const amountPatterns = [
    // Total a pagar
    /(?:total\s*a?\s*pagar|total|importe\s*total)[:\s]*\$?\s*([\d,\.]+)/gi,
    // Vencimiento con monto
    /(?:vencimiento|1.?\s*venc)[^$]*\$?\s*([\d,\.]+)/gi,
    // Monto final
    /(?:monto|importe)[:\s]*\$?\s*([\d,\.]+)/gi
  ];
  
  const foundAmounts = [];
  
  for (const pattern of amountPatterns) {
    let match;
    while ((match = pattern.exec(normalizedText)) !== null) {
      const rawAmount = match[1];
      const normalizedAmount = this.normalizeAmount(rawAmount, empresa);
      
      if (normalizedAmount && parseFloat(normalizedAmount) > 0) {
        const confidence = this.calculateAmountConfidence(match[0], normalizedAmount);
        
        foundAmounts.push({
          amount: normalizedAmount,
          confidence,
          context: match[0],
          original: rawAmount
        });
        
        console.log(`🔧 Normalizando monto: "${rawAmount}" para empresa: ${empresa}`);
        console.log(`✅ Monto normalizado: "${normalizedAmount}"`);
      }
    }
  }
  
  // Seleccionar mejor candidato
  if (foundAmounts.length > 0) {
    foundAmounts.sort((a, b) => b.confidence - a.confidence);
    const best = foundAmounts[0];
    
    console.log(`💰 Monto encontrado: ${best.amount} (original OCR: ${best.original}, empresa: ${empresa}, confianza: ${best.confidence}%, contexto: "${best.context}")`);
    
    return best.amount;
  }
  
  console.log("❌ No se pudo extraer monto");
  return null;
}
```

### 12. 📅 Extracción de Fechas

```javascript
// Detección inteligente de fechas de vencimiento
extractDueDate(text) {
  console.log("🔍 Buscando fecha de vencimiento...");
  
  // Patrones de fecha en diferentes formatos
  const datePatterns = [
    // DD/MM/YYYY o DD-MM-YYYY
    /(?:vencimiento|vence|1.?\s*venc)[:\s]*([0-9]{1,2})[\/\-]([0-9]{1,2})[\/\-]([0-9]{2,4})/gi,
    // DD de MMMM de YYYY
    /([0-9]{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\s+de\s+([0-9]{4})/gi,
    // YYYY-MM-DD (ISO)
    /([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})/g
  ];
  
  for (const pattern of datePatterns) {
    const match = pattern.exec(text);
    if (match) {
      let day, month, year;
      
      if (pattern.source.includes('enero|febrero')) {
        // Formato con nombre de mes
        day = parseInt(match[1]);
        month = this.monthNameToNumber(match[2]);
        year = parseInt(match[3]);
      } else if (pattern.source.includes('([0-9]{4})-')) {
        // Formato ISO
        year = parseInt(match[1]);
        month = parseInt(match[2]);
        day = parseInt(match[3]);
      } else {
        // Formato DD/MM/YYYY
        day = parseInt(match[1]);
        month = parseInt(match[2]);
        year = parseInt(match[3]);
      }
      
      // Validar fecha
      if (this.isValidDate(day, month, year)) {
        const dateString = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        console.log(`📅 Fecha de vencimiento encontrada: ${dateString} (patrón: ${pattern})`);
        return dateString;
      }
    }
  }
  
  console.log("❌ No se pudo extraer fecha de vencimiento");
  return null;
}
```

### 13. 🎯 Validación y Refinamiento con BD

```javascript
// Cruce con base de datos de empresas
async refineWithCompanyData(extractedData) {
  console.log("🤖 Identificando empresa con IA...");
  
  // 1. Buscar empresa en BD por nombre detectado
  let empresaInfo = null;
  if (extractedData.empresa) {
    console.log(`🔍 Verificando empresa detectada por OCR básico: "${extractedData.empresa}"`);
    empresaInfo = await this.empresaService.buscarPorNombre(extractedData.empresa);
    
    if (empresaInfo) {
      console.log(`✅ Empresa encontrada en BD: ${empresaInfo.empresa.nombre}`);
    }
  }
  
  // 2. Validar código de pago según empresa
  if (empresaInfo && extractedData.codigo_pago) {
    const validation = this.empresaService.validarIdCliente(
      empresaInfo.empresa, 
      extractedData.codigo_pago
    );
    
    extractedData.codigo_pago_validacion = validation;
    console.log(`🔍 Validación código: ${validation.razon}`);
  }
  
  // 3. Enriquecer datos con info de empresa
  if (empresaInfo) {
    extractedData.empresa = empresaInfo.empresa.nombre;
    extractedData.empresa_cuit = empresaInfo.empresa.cuit;
    extractedData.empresa_codigo = empresaInfo.empresa.codigo;
    extractedData.confidence = Math.min(100, extractedData.confidence * 1.25);
  }
  
  console.log(`🎯 Confianza con empresa: ${Math.round(extractedData.confidence)}%`);
  
  return extractedData;
}
```

### 14. 📤 Respuesta Final

```javascript
// Formateo de respuesta comercial estándar
const respuestaComercial = {
  // Datos extraídos
  id_cliente: resultado.datos?.codigo_pago || null,
  sigla_empresa: resultado.empresa?.empresa?.codigo || null,
  nombre_empresa: resultado.empresa?.empresa?.nombre || resultado.datos?.empresa || null,
  monto_pagar: resultado.datos?.monto || null,
  fecha_vencimiento: resultado.datos?.vencimiento || null,
  
  // Metadatos de procesamiento
  _metadata: {
    procesamiento_tiempo_ms: Date.now() - startTime,
    archivo_procesado: req.file.originalname,
    tamaño_archivo_bytes: req.file.size,
    api_key_usado: req.apiKey,
    timestamp: new Date().toISOString()
  }
};
```

### 15. 🧹 Limpieza Automática

```javascript
// Cleanup de archivos temporales
try {
  if (fs.existsSync(filePath)) {
    await fs.unlink(filePath);
  }
  
  // Limpiar archivos procesados adicionales
  const processedFiles = [
    filePath.replace(/\.[^.]+$/, '_processed.png'),
    filePath.replace(/\.pdf$/i, '-1.png')
  ];
  
  for (const file of processedFiles) {
    if (fs.existsSync(file)) {
      await fs.unlink(file);
    }
  }
  
} catch (cleanupError) {
  console.warn(`⚠️ No se pudo eliminar archivo temporal: ${cleanupError.message}`);
}
```

---

## 🗂️ Arquitectura de Componentes

### Backend Components

```
server/
├── 🚀 index.js                    # Servidor principal + Swagger setup
├── routes/
│   ├── 📄 commercial.js           # API comercial (PRINCIPAL)
│   └── 🔧 ocrEnhanced.js          # API desarrollo/testing
├── services/
│   ├── 🤖 ocrServiceEnhanced.js   # Motor OCR + IA
│   ├── 🏢 empresaServiceSQLite.js # Gestión empresas
│   └── 🗄️ databaseService.js      # Wrapper SQLite
└── uploads/                       # Storage temporal
```

### Responsabilidades por Componente

#### 🚀 index.js - Servidor Principal
```javascript
// Configuración central del servidor
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

// 1. Middlewares globales
app.use(helmet());                    // Security headers
app.use(cors());                     // Cross-origin requests
app.use(express.json({ limit: '50mb' }));  // JSON parsing
app.use(morgan('combined'));         // HTTP logging

// 2. Rutas principales
app.use('/api/commercial', commercialRoutes);    // API comercial
app.use('/api/ocr-enhanced', ocrEnhancedRoutes); // API desarrollo

// 3. Swagger UI
app.use('/api/commercial/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 4. Inicialización de servicios
await ocrService.initialize();       // OCR Service
await empresaService.initialize();   // Empresa Service
```

#### 📄 commercial.js - API Comercial
```javascript
// Endpoints de producción con autenticación
const router = express.Router();

// Middlewares especializados
router.use(authenticateAPIKey);      // API Key validation
router.use(rateLimiter);            // Rate limiting

// Endpoints principales
router.get('/health', healthCheck);          // ✅ Monitoreo
router.get('/info', serviceInfo);           // ℹ️ Información
router.get('/empresas', listCompanies);     // 🏢 Lista empresas
router.post('/ocr-process', processInvoice); // 🎯 OCR principal
router.post('/test-upload', testUpload);    // 🧪 Testing
```

#### 🤖 ocrServiceEnhanced.js - Motor OCR
```javascript
class OCRServiceEnhanced {
  // Procesamiento principal
  async processImageEnhanced(filePath) {
    // 1. Detectar tipo archivo
    // 2. Preprocesar imagen/PDF
    // 3. Ejecutar OCR
    // 4. Extraer datos inteligentes
    // 5. Validar con BD
    return extractedData;
  }
  
  // Especialización por formato
  async processImage(imagePath) { /* ... */ }
  async processPDF(pdfPath) { /* ... */ }
  
  // IA para extracción
  detectCompany(text) { /* ... */ }
  extractAmount(text, company) { /* ... */ }
  extractDueDate(text) { /* ... */ }
}
```

#### 🏢 empresaServiceSQLite.js - Gestión Empresas
```javascript
class EmpresaService {
  // CRUD empresas
  async obtenerTodas() { /* Lista todas */ }
  async buscarPorNombre(nombre) { /* Búsqueda fuzzy */ }
  async buscarPorCuit(cuit) { /* Búsqueda exacta */ }
  
  // Validaciones específicas
  validarIdCliente(empresa, idCliente) {
    switch(empresa.codigo) {
      case 'ESUR': return this.validarIdEdesur(idCliente);
      case 'AYSA': return this.validarIdAYSA(idCliente);
      // ... más empresas
    }
  }
}
```

---

## 💾 Gestión de Datos

### Base de Datos SQLite

```sql
-- Esquema de la tabla empresas
CREATE TABLE IF NOT EXISTS empresas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre VARCHAR(100) NOT NULL,
  codigo VARCHAR(10) UNIQUE NOT NULL,
  rubro VARCHAR(20),
  cuit VARCHAR(15),
  longitudId VARCHAR(5),
  descripcion TEXT,
  ayuda TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Datos pre-cargados (10 empresas argentinas)
INSERT INTO empresas (nombre, codigo, rubro, cuit, longitudId, descripcion, ayuda) VALUES
('Edesur', 'ESUR', 'ELEC', NULL, '8', 'Clave pago electronico', ''),
('Aysa', 'AYSA', 'AGUA', '30-50000000-1', '8', 'Clave pago agua', ''),
('Metrogas', 'MTGR', 'GAS', '30-51000000-1', '7', 'Clave pago gas', ''),
-- ... 7 empresas más
```

### Operaciones de BD

```javascript
// server/services/databaseService.js
class DatabaseService {
  async init() {
    // 1. Crear BD si no existe
    this.db = new Database(this.dbPath);
    
    // 2. Crear tablas
    await this.createTables();
    
    // 3. Seed data inicial
    await this.seedInitialData();
    
    return this;
  }
  
  async getAllEmpresas() {
    return this.db.prepare('SELECT * FROM empresas ORDER BY nombre').all();
  }
  
  async searchEmpresasByNombre(nombre) {
    // Búsqueda fuzzy con LIKE
    const query = `
      SELECT * FROM empresas 
      WHERE nombre LIKE ? OR codigo LIKE ?
      ORDER BY 
        CASE 
          WHEN nombre = ? THEN 1
          WHEN nombre LIKE ? THEN 2
          ELSE 3
        END
    `;
    
    const searchTerm = `%${nombre}%`;
    return this.db.prepare(query).all(searchTerm, searchTerm, nombre, `${nombre}%`);
  }
}
```

---

## 🔍 Procesamiento OCR Interno

### Configuración Tesseract

```javascript
// Configuración optimizada para facturas argentinas
const tesseractConfig = {
  // Idiomas
  languages: 'spa+eng',
  
  // Whitelist de caracteres (solo los necesarios)
  tessedit_char_whitelist: 
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz' +
    '0123456789áéíóúñÁÉÍÓÚÑ.,:-/$() ',
  
  // Modo de segmentación de página
  tessedit_pageseg_mode: Tesseract.PSM.AUTO,
  
  // Preservar espacios entre palabras
  preserve_interword_spaces: '1',
  
  // Configuración de confianza
  tessedit_edge_crap_ratio: '0.8',
  tessedit_quality_rej_thres: '0.1'
};
```

### Pipeline de Procesamiento

```
📄 Archivo Input
      │
      ▼
┌─────────────┐
│  Validación │ ── Tipo MIME, Tamaño, Formato
└─────────────┘
      │
      ▼
┌─────────────┐
│ Conversión  │ ── PDF → PNG (si necesario)
└─────────────┘
      │
      ▼
┌─────────────┐
│Preprocesado │ ── Mejora resolución, contraste, ruido
└─────────────┘
      │
      ▼
┌─────────────┐
│  OCR Core   │ ── Tesseract: Texto + Confianza
└─────────────┘
      │
      ▼
┌─────────────┐
│ Post-proc   │ ── Limpieza, Normalización
└─────────────┘
      │
      ▼
┌─────────────┐
│ Extracción  │ ── IA: Empresa, Monto, Fecha, Código
└─────────────┘
      │
      ▼
┌─────────────┐
│ Validación  │ ── Cruce con BD, Reglas de negocio
└─────────────┘
      │
      ▼
🎯 Datos Estructurados
```

---

## 🤖 Sistema de IA para Empresas

### Detección de Empresas por Patrones

```javascript
// Biblioteca de patrones por empresa
const COMPANY_PATTERNS = {
  'EDESUR': {
    primary: [
      /EDESUR/gi,
      /Empresa\s+Distribuidora\s+Sur/gi,
      /EDESUR\s*S\.?A\.?/gi
    ],
    secondary: [
      /electricidad/gi,
      /energía\s*eléctrica/gi,
      /kwh/gi,
      /distribuidora/gi
    ],
    exclusions: [
      /edenor/gi  // Evitar falsos positivos
    ]
  },
  
  'AYSA': {
    primary: [
      /AYSA/gi,
      /Agua\s+y\s+Saneamientos\s+Argentinos/gi
    ],
    secondary: [
      /agua\s*potable/gi,
      /saneamiento/gi,
      /medidor\s*de\s*agua/gi
    ]
  }
  // ... más empresas
};

// Algoritmo de scoring
calculateCompanyScore(text, patterns) {
  let score = 0;
  
  // Patrones primarios (alta confianza)
  for (const pattern of patterns.primary) {
    const matches = (text.match(pattern) || []).length;
    score += matches * 10;
  }
  
  // Patrones secundarios (contexto)
  for (const pattern of patterns.secondary) {
    const matches = (text.match(pattern) || []).length;
    score += matches * 2;
  }
  
  // Penalizar exclusiones
  for (const pattern of (patterns.exclusions || [])) {
    const matches = (text.match(pattern) || []).length;
    score -= matches * 5;
  }
  
  return Math.max(0, score);
}
```

### Extracción Contextual de Montos

```javascript
// Algoritmo multi-patrón para montos
const AMOUNT_PATTERNS = {
  // Patrones por contexto (orden de prioridad)
  contexts: [
    {
      name: 'total_a_pagar',
      pattern: /(?:total\s*a?\s*pagar)[:\s]*\$?\s*([\d,\.]+)/gi,
      confidence: 95
    },
    {
      name: 'primer_vencimiento',
      pattern: /(?:1.?\s*vencimiento)[^$]*\$?\s*([\d,\.]+)/gi,
      confidence: 90
    },
    {
      name: 'importe_total',
      pattern: /(?:importe\s*total)[:\s]*\$?\s*([\d,\.]+)/gi,
      confidence: 85
    }
  ],
  
  // Normalización por empresa
  normalization: {
    'EDESUR': {
      decimalSeparator: '.',
      thousandsSeparator: ',',
      format: 'US'  // 29,802.92
    },
    'AYSA': {
      decimalSeparator: ',',
      thousandsSeparator: '.',
      format: 'EU'  // 29.802,92
    }
  }
};
```

---

## 🔒 Seguridad y Autenticación

### API Key Authentication

```javascript
// Middleware de autenticación
const authenticateAPIKey = (req, res, next) => {
  // 1. Extraer API Key de headers o query
  const apiKey = req.header('X-API-Key') || req.query.api_key;
  
  // 2. Validar presencia
  if (!apiKey) {
    return res.status(401).json({
      error: "API_KEY_MISSING",
      message: "Se requiere API Key. Incluir en header 'X-API-Key' o query parameter 'api_key'"
    });
  }
  
  // 3. Validar contra lista permitida
  const validAPIKeys = process.env.API_KEYS?.split(',') || [
    'PRISMA_DEMO_2025',
    'CLIENTE_TEST_KEY', 
    'POSTMAN_TEST_KEY'
  ];
  
  if (!validAPIKeys.includes(apiKey)) {
    return res.status(403).json({
      error: "API_KEY_INVALID",
      message: "API Key inválida"
    });
  }
  
  // 4. Agregar al request para logging
  req.apiKey = apiKey;
  next();
};
```

### Rate Limiting

```javascript
// Configuración de límites
const rateLimit = require('express-rate-limit');

const commercialRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,    // 15 minutos
  max: 100,                     // 100 requests por ventana
  message: {
    error: "RATE_LIMIT_EXCEEDED",
    message: "Demasiadas solicitudes. Reintentar en 15 minutos.",
    retryAfter: "15 minutes"
  },
  standardHeaders: true,        // Return rate limit info in headers
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Rate limit por API Key
    return req.apiKey || req.ip;
  }
});
```

### File Upload Security

```javascript
// Validación estricta de archivos
const fileFilter = (req, file, cb) => {
  // 1. Lista blanca de MIME types
  const allowedMimes = [
    "image/jpeg", "image/jpg", "image/png",
    "image/webp", "image/tiff", "application/pdf"
  ];
  
  // 2. Validar MIME type
  if (!allowedMimes.includes(file.mimetype)) {
    return cb(new Error(`Tipo no soportado: ${file.mimetype}`), false);
  }
  
  // 3. Validar extensión (double-check)
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.tiff', '.pdf'];
  
  if (!allowedExts.includes(ext)) {
    return cb(new Error(`Extensión no permitida: ${ext}`), false);
  }
  
  // 4. Sanitizar nombre de archivo
  const sanitized = file.originalname
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .substring(0, 100);
    
  file.originalname = sanitized;
  
  cb(null, true);
};
```

---

## ⚡ Optimizaciones y Performance

### Memory Management

```javascript
// Configuración de memoria para Node.js
// package.json scripts
{
  "start": "node --max-old-space-size=2048 index.js",
  "dev": "nodemon --max-old-space-size=2048 index.js"
}

// Gestión de workers OCR
class OCRServiceEnhanced {
  constructor() {
    this.workerPool = [];
    this.maxWorkers = 3;  // Limitar workers concurrentes
  }
  
  async acquireWorker() {
    if (this.workerPool.length < this.maxWorkers) {
      const worker = await Tesseract.createWorker();
      this.workerPool.push(worker);
      return worker;
    }
    
    // Reutilizar worker existente
    return this.workerPool[Math.floor(Math.random() * this.workerPool.length)];
  }
  
  async releaseWorker(worker) {
    // Solo terminar si excede límite
    if (this.workerPool.length > this.maxWorkers) {
      await worker.terminate();
      const index = this.workerPool.indexOf(worker);
      if (index > -1) this.workerPool.splice(index, 1);
    }
  }
}
```

### Image Processing Optimization

```javascript
// Configuración optimizada de Sharp
const processImage = async (inputPath) => {
  const image = sharp(inputPath, {
    // Optimizaciones de memoria
    sequentialRead: true,
    limitInputPixels: 268402689  // ~16k x 16k max
  });
  
  // Procesamiento en pipeline
  const processed = await image
    .resize(1200, 1600, {
      fit: 'inside',
      withoutEnlargement: true,
      kernel: sharp.kernel.lanczos3  // Mejor calidad
    })
    .png({
      compressionLevel: 6,     // Balance tamaño/calidad
      adaptiveFiltering: true,
      palette: false
    })
    .toBuffer();
    
  return processed;
};
```

### Cleanup Automatizado

```javascript
// Servicio de limpieza automática
class CleanupService {
  constructor() {
    this.cleanupInterval = 5 * 60 * 1000;  // 5 minutos
    this.maxAge = 60 * 60 * 1000;          // 1 hora
  }
  
  start() {
    setInterval(() => {
      this.cleanupOldFiles();
    }, this.cleanupInterval);
  }
  
  async cleanupOldFiles() {
    const uploadsDir = path.join(__dirname, '../uploads');
    const files = await fs.readdir(uploadsDir);
    
    for (const file of files) {
      const filePath = path.join(uploadsDir, file);
      const stats = await fs.stat(filePath);
      const age = Date.now() - stats.mtime.getTime();
      
      if (age > this.maxAge) {
        await fs.unlink(filePath);
        console.log(`🧹 Archivo eliminado: ${file} (edad: ${Math.round(age/1000/60)} min)`);
      }
    }
  }
}
```

---

## 🐛 Logging y Monitoreo

### Sistema de Logging Detallado

```javascript
// Configuración de logging por módulo
const loggers = {
  ocr: (message, data) => console.log(`🤖 [OCR] ${message}`, data || ''),
  upload: (message, data) => console.log(`📁 [UPLOAD] ${message}`, data || ''),
  api: (message, data) => console.log(`🌐 [API] ${message}`, data || ''),
  db: (message, data) => console.log(`💾 [DB] ${message}`, data || ''),
  error: (message, error) => console.error(`❌ [ERROR] ${message}`, error)
};

// Request tracking
const requestTracker = (req, res, next) => {
  const startTime = Date.now();
  const requestId = require('uuid').v4().substring(0, 8);
  
  req.requestId = requestId;
  
  loggers.api(`Request started [${requestId}]`, {
    method: req.method,
    url: req.url,
    apiKey: req.apiKey,
    userAgent: req.get('User-Agent')
  });
  
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    loggers.api(`Request completed [${requestId}]`, {
      statusCode: res.statusCode,
      duration: `${duration}ms`
    });
  });
  
  next();
};
```

### Métricas de Performance

```javascript
// Métricas por endpoint
class MetricsCollector {
  constructor() {
    this.metrics = {
      requests: 0,
      successfulOCR: 0,
      failedOCR: 0,
      avgProcessingTime: 0,
      filesSizes: [],
      companiesDetected: {}
    };
  }
  
  recordOCRRequest(startTime, success, fileSize, company) {
    this.metrics.requests++;
    
    const processingTime = Date.now() - startTime;
    this.metrics.avgProcessingTime = 
      (this.metrics.avgProcessingTime + processingTime) / this.metrics.requests;
    
    if (success) {
      this.metrics.successfulOCR++;
      this.metrics.filesSizes.push(fileSize);
      
      if (company) {
        this.metrics.companiesDetected[company] = 
          (this.metrics.companiesDetected[company] || 0) + 1;
      }
    } else {
      this.metrics.failedOCR++;
    }
  }
  
  getStats() {
    return {
      ...this.metrics,
      successRate: (this.metrics.successfulOCR / this.metrics.requests * 100).toFixed(2),
      avgFileSize: this.metrics.filesSizes.length > 0 
        ? (this.metrics.filesSizes.reduce((a, b) => a + b, 0) / this.metrics.filesSizes.length / 1024 / 1024).toFixed(2) + ' MB'
        : '0 MB'
    };
  }
}
```

---

## 📈 Escalabilidad y Futuras Mejoras

### Arquitectura para Escalar

```javascript
// Preparado para múltiples instancias
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  console.log(`Master ${process.pid} iniciando`);
  
  // Crear workers
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
  
  cluster.on('exit', (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} terminó`);
    cluster.fork();  // Restart automático
  });
  
} else {
  // Worker processes
  require('./index.js');
  console.log(`Worker ${process.pid} iniciado`);
}
```

### Optimizaciones Futuras

1. **Queue System**: Redis + Bull para procesamiento asíncrono
2. **Caching**: Redis para resultados de OCR frecuentes  
3. **CDN**: AWS S3 + CloudFront para archivos estáticos
4. **Database**: PostgreSQL para alta concurrencia
5. **Monitoring**: Prometheus + Grafana
6. **AI Enhancement**: TensorFlow.js para mejor detección

---

Esta documentación técnica explica **exactamente lo que sucede por detrás** en cada request al sistema PRISMA OCR, desde la recepción del archivo hasta la entrega de datos estructurados. Cada componente, proceso y optimización está detallado para facilitar el mantenimiento, debugging y futuras mejoras del sistema.
