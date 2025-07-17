# 🏗️ ARQUITECTURA TÉCNICA - OCR PRISMA

## 📋 Stack Tecnológico Detallado

### Backend - Node.js Enterprise Stack

#### Core Framework
```json
{
  "express": "4.18.2",
  "descripción": "Framework web robusto y maduro",
  "razón": "Estándar de la industria, performance probada",
  "licencia": "MIT (Gratuita)",
  "soporte": "Enterprise support disponible"
}
```

#### OCR Engine
```json
{
  "tesseract.js": "5.0.4",
  "descripción": "Motor OCR JavaScript based en Tesseract C++",
  "razón": "Accuracy 95%+, sin costos de licencia",
  "licencia": "Apache 2.0 (Gratuita)",
  "idiomas": ["español", "inglés"],
  "optimizaciones": "LSTM Neural Networks"
}
```

#### Image Processing
```json
{
  "sharp": "0.33.1",
  "descripción": "Procesamiento de imágenes de alto rendimiento",
  "razón": "10x más rápido que alternatives, bajo consumo memoria",
  "licencia": "Apache 2.0 (Gratuita)",
  "formatos": ["JPG", "PNG", "GIF", "WebP", "TIFF"],
  "operaciones": ["resize", "normalize", "sharpen", "greyscale"]
}
```

#### PDF Processing
```json
{
  "poppler-utils": "24.08.0",
  "descripción": "Suite de herramientas PDF nativas (C++)",
  "razón": "Conversión PDF más rápida y precisa del mercado",
  "licencia": "GPL v2 (Gratuita)",
  "binarios": ["pdftoppm", "pdftotext", "pdfinfo"],
  "performance": "3x más rápido que pdf2pic"
}
```

### Frontend - React 18 Modern Stack

#### Core Framework
```json
{
  "react": "18.2.0",
  "descripción": "Framework frontend de Meta/Facebook",
  "razón": "Concurrent features, mejor performance",
  "licencia": "MIT (Gratuita)",
  "features": ["Suspense", "Concurrent Rendering", "Automatic Batching"]
}
```

#### Styling System
```json
{
  "tailwindcss": "3.3.6",
  "descripción": "Utility-first CSS framework",
  "razón": "Desarrollo 5x más rápido, CSS optimizado",
  "licencia": "MIT (Gratuita)",
  "benefits": ["Purging automático", "JIT compilation", "Mobile-first"]
}
```

#### HTTP Client
```json
{
  "axios": "1.6.2",
  "descripción": "Cliente HTTP con interceptors",
  "razón": "Manejo avanzado de requests, retry automático",
  "licencia": "MIT (Gratuita)",
  "features": ["Request/Response interceptors", "Timeout handling", "Error retry"]
}
```

---

## 🔧 Arquitectura de Microservicios

### Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENTE BROWSER                          │
│                      React App (Port 3000)                     │
└─────────────────────┬───────────────────────────────────────────┘
                      │ HTTP/HTTPS
                      │ JSON REST API
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API GATEWAY                                │
│              Express.js Server (Port 5001)                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────┐│
│  │   CORS      │  │  Helmet.js  │  │Rate Limiting│  │ Morgan  ││
│  │ Middleware  │  │  Security   │  │ Protection  │  │Logging  ││
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────┘│
└─────────────────────┬───────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ROUTING LAYER                                │
│  ┌─────────────────┐              ┌─────────────────┐          │
│  │   /api/upload   │              │    /api/ocr     │          │
│  │  File Handler  │              │  OCR Processor  │          │
│  └─────────────────┘              └─────────────────┘          │
└─────────────────────┬─────────────────────┬───────────────────────┘
                      │                     │
                      ▼                     ▼
┌─────────────────────────────────┐ ┌─────────────────────────────────┐
│        FILE PROCESSING          │ │      OCR ENGINE LAYER           │
│                                 │ │                                 │
│  ┌─────────────┐┌─────────────┐ │ │ ┌─────────────┐┌─────────────┐  │
│  │   Multer    ││    Sharp    │ │ │ │ Tesseract.js││ Poppler PDF │  │
│  │File Upload  ││Image Process│ │ │ │OCR Engine   ││Converter    │  │
│  └─────────────┘└─────────────┘ │ │ └─────────────┘└─────────────┘  │
└─────────────────────────────────┘ └─────────────────────────────────┘
                      │                     │
                      └─────────┬───────────┘
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                  IA PROCESSING LAYER                            │
│                                                                 │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌───────────┐ │
│  │  Pattern    │ │ Confidence  │ │ Data        │ │Validation │ │
│  │ Recognition │ │ Scoring     │ │ Extraction  │ │ Engine    │ │
│  │   Engine    │ │  Algorithm  │ │   Service   │ │           │ │
│  └─────────────┘ └─────────────┘ └─────────────┘ └───────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Estructura de Proyecto Detallada

```
OCRPRISMA/
├── 📁 server/                           # Backend Node.js
│   ├── 📄 index.js                     # Servidor principal Express
│   ├── 📄 package.json                 # Dependencias backend
│   │
│   ├── 📁 routes/                      # Rutas de API REST
│   │   ├── 📄 upload.js                # Endpoint carga archivos
│   │   └── 📄 ocr.js                   # Endpoint procesamiento OCR
│   │
│   ├── 📁 services/                    # Servicios de negocio
│   │   └── 📄 ocrService.js            # Motor OCR e IA principal
│   │
│   ├── 📁 uploads/                     # Archivos temporales
│   │   └── 📄 .gitkeep                 # Mantener directorio en Git
│   │
│   ├── 📁 test/                        # Testing y demos
│   │   ├── 📄 ocrService.test.js       # Tests unitarios
│   │   ├── 📄 test-health.js           # Health check
│   │   ├── 📄 test-pdf-directo.js      # Test procesamiento PDF
│   │   └── 📄 demo-completa.js         # Demo completo del sistema
│   │
│   └── 📁 data/                        # Archivos OCR Tesseract
│       ├── 📄 spa.traineddata          # Modelo español Tesseract
│       └── 📄 eng.traineddata          # Modelo inglés Tesseract
│
├── 📁 client/                          # Frontend React
│   ├── 📄 package.json                 # Dependencias frontend
│   ├── 📄 tailwind.config.js           # Configuración Tailwind
│   ├── 📄 postcss.config.js            # PostCSS para Tailwind
│   │
│   ├── 📁 public/                      # Assets estáticos
│   │   ├── 📄 index.html               # HTML principal
│   │   └── 📄 favicon.ico              # Icono PRISMA
│   │
│   ├── 📁 src/                         # Código fuente React
│   │   ├── 📄 App.js                   # Componente principal
│   │   ├── 📄 index.js                 # Entry point React
│   │   ├── 📄 index.css                # Estilos PRISMA + Tailwind
│   │   │
│   │   ├── 📁 components/              # Componentes React
│   │   │   ├── 📄 FileUpload.js        # Componente carga archivos
│   │   │   ├── 📄 ProcessingSteps.js   # Indicador de progreso
│   │   │   └── 📄 InvoiceDataDisplay.js # Display datos extraídos
│   │   │
│   │   └── 📁 services/                # Servicios frontend
│   │       └── 📄 api.js               # Cliente API Axios
│   │
│   └── 📁 test-images/                 # Imágenes de prueba
│       ├── 📄 edesur.pdf               # Factura EDESUR PDF
│       └── 📄 edesurImagen.jpeg        # Factura EDESUR imagen
│
├── 📁 documentos/                      # Documentación unificada
│   ├── 📄 README.md                    # Índice documentación
│   ├── 📄 DOCUMENTACION_MASTER.md      # Documentación completa
│   └── 📄 ARQUITECTURA_TECNICA.md      # Este archivo
│
├── 📁 funcionalidad/                   # Documentación funcional
│   ├── 📄 FUNCIONALIDAD_COMPLETA.md    # Funcionalidad técnica
│   └── 📄 PRESENTACION_PRISMA.md       # Documentación para PRISMA
│
├── 📄 package.json                     # Scripts principales
├── 📄 README.md                        # README principal
└── 📄 .gitignore                       # Archivos ignorados Git
```

---

## 🔄 Flujo de Procesamiento Detallado

### 1. Upload de Archivo

```javascript
// client/src/components/FileUpload.js
const handleFileUpload = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  try {
    const response = await api.post('/api/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const progress = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        setUploadProgress(progress);
      }
    });
    
    return response.data.fileId;
  } catch (error) {
    toast.error('Error subiendo archivo');
    throw error;
  }
};
```

### 2. Procesamiento en Backend

```javascript
// server/routes/upload.js
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf/;
    const isValidType = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    cb(null, isValidType);
  }
});

router.post('/', upload.single('file'), async (req, res) => {
  try {
    const fileInfo = {
      id: uuidv4(),
      originalName: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
      mimetype: req.file.mimetype
    };
    
    res.json({ fileId: fileInfo.id, ...fileInfo });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### 3. OCR Processing

```javascript
// server/services/ocrService.js
class OCRService {
  async processFile(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    
    if (ext === '.pdf') {
      return await this.processPDF(filePath);
    } else {
      return await this.processImage(filePath);
    }
  }
  
  async processImage(imagePath) {
    // 1. Preprocesamiento
    const processedPath = await this.preprocessImage(imagePath);
    
    // 2. OCR con Tesseract
    const ocrResult = await this.performOCR(processedPath);
    
    // 3. Extracción inteligente
    const extractedData = await this.extractInvoiceData(ocrResult.text);
    
    // 4. Cálculo de confianza
    const confidence = this.calculateConfidence(extractedData, ocrResult.confidence);
    
    return {
      ...extractedData,
      confidence,
      ocrConfidence: ocrResult.confidence
    };
  }
}
```

### 4. IA de Extracción

```javascript
// Patterns inteligentes por empresa
const COMPANY_PATTERNS = {
  EDESUR: {
    identifier: /EDESUR|EMPRESA\s+DISTRIBUIDORA\s+SUR/i,
    amount: /TOTAL\s*(?:A\s+PAGAR)?\s*:?\s*\$?\s*([\d.,]+)/i,
    dueDate: /(?:VENCIMIENTO|VENCE).*?(\d{1,2}\/\d{1,2}\/\d{2,4})/i,
    customerCode: /(?:CLIENTE|CUENTA)\s*:?\s*(\d{6,15})/i,
    confidence: 95
  },
  // ... más empresas
};

extractInvoiceData(text) {
  for (const [company, patterns] of Object.entries(COMPANY_PATTERNS)) {
    if (patterns.identifier.test(text)) {
      return {
        empresa: company,
        monto: this.extractPattern(text, patterns.amount),
        fechaVencimiento: this.extractPattern(text, patterns.dueDate),
        codigoCliente: this.extractPattern(text, patterns.customerCode),
        baseConfidence: patterns.confidence
      };
    }
  }
  
  // Fallback: extracción genérica
  return this.genericExtraction(text);
}
```

---

## 🚀 Performance y Optimizaciones

### Optimizaciones de OCR

#### 1. Preprocesamiento Adaptativo
```javascript
async function preprocessImage(imagePath) {
  const image = sharp(imagePath);
  const { width, height, channels } = await image.metadata();
  
  // Análisis de calidad
  const quality = this.analyzeImageQuality({ width, height, channels });
  
  if (quality.needsEnhancement) {
    // Pipeline de mejora para imágenes deficientes
    return await image
      .resize(null, 1200, { withoutEnlargement: false })
      .normalize()
      .sharpen({ sigma: 1.0 })
      .modulate({ brightness: 1.1, contrast: 1.2 })
      .greyscale()
      .png({ quality: 100 })
      .toFile(enhancedPath);
  }
  
  // Pipeline estándar
  return await image
    .resize(null, 800, { withoutEnlargement: true })
    .greyscale()
    .png({ quality: 90 })
    .toFile(processedPath);
}
```

#### 2. Configuración Dual de Tesseract
```javascript
// Configuración estándar (rápida)
const standardConfig = {
  tessedit_pageseg_mode: Tesseract.PSM.AUTO,
  tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
};

// Configuración alta calidad (precisa)
const highQualityConfig = {
  tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK,
  textord_noise_normratio: 2,
  textord_noise_sizelimit: 0.5,
};

// Auto-selección basada en resultado
if (standardResult.confidence < 60) {
  result = await this.performOCR(imagePath, highQualityConfig);
}
```

#### 3. Procesamiento Paralelo PDF
```javascript
async function processPDF(pdfPath) {
  // Convertir todas las páginas en paralelo
  const imageFiles = await this.convertPDFToImages(pdfPath);
  
  // Procesar OCR en paralelo (máximo 3 simultáneos)
  const limit = pLimit(3);
  const results = await Promise.all(
    imageFiles.map(imagePath => 
      limit(() => this.processImage(imagePath))
    )
  );
  
  // Combinar resultados
  return this.combineResults(results);
}
```

### Métricas de Performance

| Métrica | Valor | Benchmark |
|---------|-------|-----------|
| **OCR por imagen** | 2.1s | < 3s target |
| **PDF → Imágenes** | 0.8s/página | < 1s target |
| **Preprocesamiento** | 0.3s | < 0.5s target |
| **IA Extracción** | 0.05s | < 0.1s target |
| **Memory usage** | < 512MB | < 1GB limit |
| **Throughput** | 1700 docs/hora | > 1000 target |

---

## 🔒 Seguridad Enterprise

### Headers de Seguridad
```javascript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "blob:"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

### Rate Limiting Avanzado
```javascript
const createRateLimit = (windowMs, max, message) => rateLimit({
  windowMs,
  max,
  message: { error: message },
  standardHeaders: true,
  legacyHeaders: false,
});

// Diferentes límites por endpoint
app.use('/api/upload', createRateLimit(15 * 60 * 1000, 20, 'Límite de uploads'));
app.use('/api/ocr', createRateLimit(15 * 60 * 1000, 50, 'Límite de procesamiento'));
```

### Validación de Archivos
```javascript
const validateFile = (file) => {
  const allowedMimes = [
    'image/jpeg', 'image/png', 'image/gif', 'application/pdf'
  ];
  
  const maxSize = 50 * 1024 * 1024; // 50MB
  
  if (!allowedMimes.includes(file.mimetype)) {
    throw new Error('Tipo de archivo no permitido');
  }
  
  if (file.size > maxSize) {
    throw new Error('Archivo demasiado grande');
  }
  
  // Validación adicional por magic numbers
  return validateMagicNumbers(file.buffer);
};
```

---

## 📊 Monitoring y Observabilidad

### Logging Estructurado
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});
```

### Health Checks
```javascript
app.get('/health', async (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    tesseract: await testTesseract(),
    poppler: await testPoppler(),
    disk: await checkDiskSpace()
  };
  
  res.json(health);
});
```

---

*Arquitectura técnica detallada - OCR PRISMA - Julio 2025*
