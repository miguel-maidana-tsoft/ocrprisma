# 🔧 FUNCIONALIDAD COMPLETA - OCR PRISMA

## 🎯 OVERVIEW DEL SISTEMA

**OCR PRISMA** es una solución completa de procesamiento inteligente de facturas que combina tecnología OCR de vanguardia con Inteligencia Artificial propietaria para extraer automáticamente datos críticos de facturas de servicios públicos argentinos.

### 🚀 Funcionalidades Principales

1. **📄 Procesamiento PDF y Imágenes** - Soporte universal de formatos
2. **🧠 IA de Extracción** - Algoritmos propietarios de reconocimiento de patrones
3. **📊 Sistema de Confianza** - Scoring inteligente multi-factor
4. **🎨 Interfaz PRISMA** - UI corporativa responsiva
5. **⚡ Performance Optimizada** - Pipeline de procesamiento avanzado

---

## 📄 PROCESAMIENTO DE ARCHIVOS

### Formatos Soportados

| Formato | Extensión | Tamaño Máximo | Optimización |
|---------|-----------|---------------|--------------|
| **PDF** | .pdf | 50MB | Conversión nativa + OCR |
| **JPEG** | .jpg, .jpeg | 50MB | Preprocesamiento Sharp |
| **PNG** | .png | 50MB | Optimización lossless |
| **GIF** | .gif | 50MB | Frame extraction |

### Pipeline de Procesamiento PDF

#### 1. Análisis del Archivo PDF
```javascript
async function analyzePDF(pdfPath) {
  const pdfInfo = await getPDFInfo(pdfPath);
  
  return {
    pages: pdfInfo.pages,
    hasText: pdfInfo.textContent > 100,
    isScanned: pdfInfo.images > pdfInfo.textContent,
    encrypted: pdfInfo.encrypted,
    size: pdfInfo.fileSize
  };
}
```

#### 2. Estrategia de Procesamiento Dual

**MÉTODO A: Extracción Directa (PDFs con Texto)**
```javascript
// Para PDFs nativos con texto vectorial
async function extractDirectText(pdfPath) {
  const process = spawn('pdftotext.exe', [
    '-layout',    // Preservar layout
    '-enc', 'UTF-8',  // Encoding UTF-8
    pdfPath,      // Archivo de entrada
    '-'           // Output a stdout
  ]);
  
  return captureOutput(process);
}
```

**MÉTODO B: Conversión a Imagen + OCR (PDFs Escaneados)**
```javascript
// Para PDFs escaneados o complejos
async function convertAndOCR(pdfPath) {
  // 1. PDF → PNG con Poppler
  const images = await convertPDFToImages(pdfPath);
  
  // 2. OCR en paralelo
  const limit = pLimit(3); // Máximo 3 páginas simultáneas
  const results = await Promise.all(
    images.map(imagePath => 
      limit(() => performOCR(imagePath))
    )
  );
  
  // 3. Combinar resultados
  return combinePageResults(results);
}
```

#### 3. Conversión PDF → PNG Optimizada
```javascript
async function convertPDFToImages(pdfPath) {
  const outputDir = path.dirname(pdfPath);
  const baseName = path.basename(pdfPath, '.pdf');
  
  const args = [
    '-png',           // Formato PNG (sin pérdida)
    '-r', '150',      // 150 DPI (óptimo para OCR)
    '-gray',          // Escala de grises (mejor OCR)
    '-cropbox',       // Usar cropbox del PDF
    pdfPath,          // Archivo de entrada
    path.join(outputDir, baseName)  // Prefijo de salida
  ];
  
  return new Promise((resolve, reject) => {
    const process = spawn(popplerPath, args);
    
    process.on('close', (code) => {
      if (code === 0) {
        const generatedImages = findGeneratedImages(outputDir, baseName);
        resolve(generatedImages.sort()); // Ordenar páginas
      } else {
        reject(new Error(`Conversión falló: código ${code}`));
      }
    });
  });
}
```

### Pipeline de Procesamiento de Imágenes

#### 1. Análisis de Calidad Automático
```javascript
async function analyzeImageQuality(imagePath) {
  const image = sharp(imagePath);
  const metadata = await image.metadata();
  const stats = await image.stats();
  
  const quality = {
    resolution: metadata.width * metadata.height,
    density: metadata.density || 72,
    channels: metadata.channels,
    hasAlpha: metadata.hasAlpha,
    brightness: stats.channels[0].mean,
    contrast: stats.channels[0].stdev
  };
  
  // Scoring de calidad (0-100)
  let score = 100;
  
  if (quality.resolution < 640000) score -= 20;  // < 800x600
  if (quality.density < 150) score -= 15;        // < 150 DPI
  if (quality.contrast < 30) score -= 25;        // Bajo contraste
  if (quality.brightness < 50 || quality.brightness > 200) score -= 15;
  
  return {
    score: Math.max(score, 0),
    needsEnhancement: score < 70,
    metadata: quality
  };
}
```

#### 2. Preprocesamiento Inteligente
```javascript
async function preprocessImage(imagePath) {
  const quality = await analyzeImageQuality(imagePath);
  const image = sharp(imagePath);
  
  if (quality.needsEnhancement) {
    // PIPELINE AVANZADO para imágenes deficientes
    return await image
      .resize(null, 1200, { 
        withoutEnlargement: false,
        kernel: sharp.kernel.lanczos3  // Mejor algoritmo de scaling
      })
      .normalize({
        lower: 1,   // Percentile 1
        upper: 99   // Percentile 99
      })
      .sharpen({
        sigma: 1.0,      // Suavidad del enfoque
        flat: 1.0,       // Umbral de área plana
        jagged: 2.0      // Umbral de bordes
      })
      .modulate({
        brightness: 1.1,  // +10% brillo
        contrast: 1.2     // +20% contraste
      })
      .greyscale()
      .png({ quality: 100, compressionLevel: 0 })
      .toFile(enhancedPath);
  }
  
  // PIPELINE ESTÁNDAR
  return await image
    .resize(null, 800, { withoutEnlargement: true })
    .normalize()
    .greyscale()
    .png({ quality: 90, compressionLevel: 6 })
    .toFile(processedPath);
}
```

---

## 🧠 INTELIGENCIA ARTIFICIAL PROPIETARIA

### Arquitectura de IA

#### 1. Motor de Reconocimiento de Patrones
```javascript
class IntelligentPatternEngine {
  constructor() {
    this.companyPatterns = this.loadCompanyPatterns();
    this.genericPatterns = this.loadGenericPatterns();
    this.validationRules = this.loadValidationRules();
  }
  
  async extractInvoiceData(text) {
    // 1. Normalización del texto
    const normalizedText = this.normalizeText(text);
    
    // 2. Identificación de empresa
    const company = this.identifyCompany(normalizedText);
    
    // 3. Extracción específica por empresa
    if (company) {
      return await this.extractWithCompanyPatterns(normalizedText, company);
    }
    
    // 4. Fallback: extracción genérica
    return await this.extractWithGenericPatterns(normalizedText);
  }
}
```

#### 2. Patrones Específicos por Empresa
```javascript
const COMPANY_PATTERNS = {
  EDESUR: {
    identifier: [
      /EDESUR/i,
      /EMPRESA\s+DISTRIBUIDORA\s+SUR/i,
      /ELECTRICIDAD\s+SUR/i
    ],
    amount: [
      /TOTAL\s*(?:A\s+PAGAR)?\s*:?\s*\$?\s*([\d.,]+)/i,
      /IMPORTE\s+TOTAL.*?\$?\s*([\d.,]+)/i,
      /DEBE\s+PAGAR.*?\$?\s*([\d.,]+)/i
    ],
    dueDate: [
      /(?:VENCIMIENTO|VENCE).*?(\d{1,2}\/\d{1,2}\/\d{2,4})/i,
      /FECHA.*?PAGO.*?(\d{1,2}\/\d{1,2}\/\d{2,4})/i,
      /HASTA\s+EL.*?(\d{1,2}\/\d{1,2}\/\d{2,4})/i
    ],
    customerCode: [
      /(?:CLIENTE|CUENTA|NRO.*CLIENTE)\s*:?\s*(\d{6,15})/i,
      /MEDIDOR.*?(\d{6,15})/i,
      /SUMINISTRO.*?(\d{6,15})/i
    ],
    confidence: 95,
    
    // Validaciones específicas EDESUR
    validators: {
      amount: (amount) => {
        const num = parseFloat(amount.replace(/[.,]/g, ''));
        return num > 0 && num < 1000000; // Entre $0 y $1M
      },
      customerCode: (code) => {
        return /^\d{8,12}$/.test(code); // 8-12 dígitos
      }
    }
  },
  
  AYSA: {
    identifier: [
      /AYSA/i,
      /AGUA\s+Y\s+SANEAMIENTOS\s+ARGENTINOS/i,
      /AGUAS\s+ARGENTINAS/i
    ],
    amount: [
      /TOTAL\s+A\s+PAGAR.*?\$\s*([\d.,]+)/i,
      /IMPORTE.*?\$\s*([\d.,]+)/i
    ],
    dueDate: [
      /FECHA.*?VENCIMIENTO.*?(\d{1,2}\/\d{1,2}\/\d{2,4})/i,
      /VENCE.*?(\d{1,2}\/\d{1,2}\/\d{2,4})/i
    ],
    customerCode: [
      /(?:CUENTA|CLIENTE)\s*:?\s*(\d{6,15})/i,
      /MEDIDOR.*?(\d{6,15})/i
    ],
    confidence: 93,
    
    validators: {
      amount: (amount) => {
        const num = parseFloat(amount.replace(/[.,]/g, ''));
        return num > 0 && num < 500000; // AYSA típicamente menos que electricidad
      }
    }
  },
  
  MOVISTAR: {
    identifier: [
      /MOVISTAR/i,
      /TELEFÓNICA/i,
      /MÓVIL/i
    ],
    amount: [
      /TOTAL.*?\$\s*([\d.,]+)/i,
      /IMPORTE.*?\$\s*([\d.,]+)/i,
      /DEBE\s+ABONAR.*?\$\s*([\d.,]+)/i
    ],
    dueDate: [
      /VENCIMIENTO.*?(\d{1,2}\/\d{1,2}\/\d{2,4})/i,
      /FECHA.*?PAGO.*?(\d{1,2}\/\d{1,2}\/\d{2,4})/i
    ],
    customerCode: [
      /(?:LÍNEA|NÚMERO).*?(\d{8,15})/i,
      /CLIENTE.*?(\d{6,15})/i
    ],
    confidence: 90,
    
    validators: {
      customerCode: (code) => {
        return /^(11|15)\d{8}$/.test(code); // Formato típico celular argentino
      }
    }
  }
  
  // + 7 empresas más con patrones específicos
};
```

#### 3. Algoritmo de Extracción Inteligente
```javascript
async function extractWithCompanyPatterns(text, companyName) {
  const patterns = COMPANY_PATTERNS[companyName];
  const extracted = {};
  
  // Extracción con múltiples patrones por campo
  for (const [field, patternArray] of Object.entries(patterns)) {
    if (Array.isArray(patternArray)) {
      for (const pattern of patternArray) {
        const match = text.match(pattern);
        if (match && match[1]) {
          extracted[field] = match[1].trim();
          break; // Usar primer match exitoso
        }
      }
    }
  }
  
  // Validación específica por empresa
  if (patterns.validators) {
    for (const [field, validator] of Object.entries(patterns.validators)) {
      if (extracted[field] && !validator(extracted[field])) {
        delete extracted[field]; // Remover datos inválidos
      }
    }
  }
  
  return {
    empresa: companyName,
    monto: extracted.amount,
    fechaVencimiento: extracted.dueDate,
    codigoCliente: extracted.customerCode,
    baseConfidence: patterns.confidence
  };
}
```

### Normalización de Texto
```javascript
function normalizeText(rawText) {
  return rawText
    // Normalizar espacios
    .replace(/\s+/g, ' ')
    // Normalizar caracteres especiales
    .replace(/[àáâãäå]/g, 'a')
    .replace(/[èéêë]/g, 'e')
    .replace(/[ìíîï]/g, 'i')
    .replace(/[òóôõö]/g, 'o')
    .replace(/[ùúûü]/g, 'u')
    .replace(/ñ/g, 'n')
    // Normalizar símbolos monetarios
    .replace(/[\$]/g, '$')
    // Normalizar separadores de miles
    .replace(/(\d)\.(\d{3})/g, '$1$2')
    .replace(/(\d),(\d{3})/g, '$1$2')
    // Limpiar caracteres extraños
    .replace(/[^\w\s\.\,\$\-\/\:\(\)\[\]]/g, ' ')
    .trim();
}
```

---

## 📊 SISTEMA DE CONFIANZA INTELIGENTE

### Algoritmo Multi-Factor

El sistema de confianza utiliza un enfoque multi-dimensional que analiza múltiples factores para determinar la calidad de la extracción:

#### 1. Factores de Confianza

```javascript
function calculateIntelligentConfidence(extractedData, ocrConfidence, textQuality) {
  const factors = {
    // Factor 1: Confianza base del OCR (40%)
    ocrBase: ocrConfidence * 0.4,
    
    // Factor 2: Reconocimiento de empresa (30%)
    companyRecognition: calculateCompanyConfidence(extractedData.empresa) * 0.3,
    
    // Factor 3: Validación de formato de monto (20%)
    amountValidation: validateAmountFormat(extractedData.monto) * 0.2,
    
    // Factor 4: Validación de fecha (10%)
    dateValidation: validateDateFormat(extractedData.fechaVencimiento) * 0.1
  };
  
  // Bonificaciones adicionales
  const bonuses = {
    // Bonificación por calidad de texto
    textQuality: textQuality > 80 ? 5 : 0,
    
    // Bonificación por completitud de datos
    completeness: calculateCompletenessBonus(extractedData),
    
    // Bonificación por consistencia
    consistency: validateDataConsistency(extractedData) ? 5 : -10
  };
  
  const baseScore = Object.values(factors).reduce((sum, factor) => sum + factor, 0);
  const bonusScore = Object.values(bonuses).reduce((sum, bonus) => sum + bonus, 0);
  
  return Math.min(Math.max(baseScore + bonusScore, 0), 100);
}
```

#### 2. Validación de Empresa
```javascript
function calculateCompanyConfidence(empresa) {
  if (!empresa) return 0;
  
  const knownCompanies = {
    'EDESUR': 95,
    'AYSA': 93,
    'MOVISTAR': 90,
    'EDENOR': 95,
    'METROGAS': 88,
    'CLARO': 87,
    'PERSONAL': 85,
    'TELECENTRO': 82,
    'NATURGY': 80,
    'FIBERTEL': 78
  };
  
  return knownCompanies[empresa.toUpperCase()] || 60; // 60% para empresas no conocidas
}
```

#### 3. Validación de Formato de Monto
```javascript
function validateAmountFormat(monto) {
  if (!monto) return 0;
  
  // Limpiar y normalizar
  const cleanAmount = monto.replace(/[\$\s]/g, '').replace(/\./g, '').replace(/,/g, '.');
  
  // Verificar formato numérico
  if (!/^\d+(\.\d{1,2})?$/.test(cleanAmount)) return 40;
  
  const numericValue = parseFloat(cleanAmount);
  
  // Validaciones de rango
  if (numericValue <= 0) return 0;
  if (numericValue > 1000000) return 30; // Muy alto, posible error
  if (numericValue < 100) return 50;     // Muy bajo, sospechoso
  
  // Rangos típicos por empresa
  if (numericValue >= 500 && numericValue <= 50000) return 100;  // Rango normal
  if (numericValue >= 100 && numericValue <= 100000) return 85;  // Rango aceptable
  
  return 70; // Por defecto
}
```

#### 4. Validación de Fecha
```javascript
function validateDateFormat(fecha) {
  if (!fecha) return 0;
  
  // Patrones de fecha soportados
  const datePatterns = [
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/,  // DD/MM/YYYY
    /^(\d{1,2})\/(\d{1,2})\/(\d{2})$/,  // DD/MM/YY
    /^(\d{1,2})-(\d{1,2})-(\d{4})$/,    // DD-MM-YYYY
  ];
  
  let match = null;
  for (const pattern of datePatterns) {
    match = fecha.match(pattern);
    if (match) break;
  }
  
  if (!match) return 20; // Formato no reconocido
  
  const [, day, month, year] = match;
  const fullYear = year.length === 2 ? `20${year}` : year;
  
  // Validar fecha
  const date = new Date(fullYear, month - 1, day);
  const isValidDate = date.getFullYear() == fullYear && 
                     date.getMonth() == month - 1 && 
                     date.getDate() == day;
  
  if (!isValidDate) return 30;
  
  // Validar que sea fecha futura (vencimiento)
  const today = new Date();
  const daysFromNow = (date - today) / (1000 * 60 * 60 * 24);
  
  if (daysFromNow < -30) return 40;  // Más de 30 días vencida
  if (daysFromNow < 0) return 70;    // Vencida pero reciente
  if (daysFromNow > 365) return 50;  // Más de 1 año en futuro
  
  return 100; // Fecha válida y lógica
}
```

#### 5. Validación de Consistencia
```javascript
function validateDataConsistency(data) {
  const checks = [];
  
  // Check 1: Si hay empresa, debe haber monto
  if (data.empresa && !data.monto) checks.push(false);
  
  // Check 2: Si hay monto muy alto, empresa debe ser conocida
  if (data.monto) {
    const amount = parseFloat(data.monto.replace(/[^\d.,]/g, '').replace(/,/g, '.'));
    if (amount > 50000 && !data.empresa) checks.push(false);
  }
  
  // Check 3: Código de cliente debe coincidir con formato de empresa
  if (data.empresa === 'MOVISTAR' && data.codigoCliente) {
    if (!/^(11|15)\d{8}$/.test(data.codigoCliente)) checks.push(false);
  }
  
  // Check 4: Fecha de vencimiento debe ser lógica
  if (data.fechaVencimiento && data.empresa) {
    const date = new Date(data.fechaVencimiento.split('/').reverse().join('-'));
    const daysFromNow = (date - new Date()) / (1000 * 60 * 60 * 24);
    if (daysFromNow < -365 || daysFromNow > 365) checks.push(false);
  }
  
  return checks.length === 0 || checks.every(check => check !== false);
}
```

---

## 🎨 INTERFAZ USUARIO - PRISMA DESIGN SYSTEM

### Componentes React Principales

#### 1. FileUpload Component
```javascript
const FileUpload = () => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    
    if (!file) return;
    
    // Validación de archivo
    if (file.size > 50 * 1024 * 1024) {
      toast.error('Archivo demasiado grande. Máximo 50MB.');
      return;
    }
    
    // Upload con progress
    try {
      const fileId = await uploadFile(file, (progress) => {
        setUploadProgress(progress);
      });
      
      onFileUploaded(fileId);
      toast.success('Archivo subido correctamente');
    } catch (error) {
      toast.error('Error subiendo archivo');
    }
  }, []);
  
  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif'],
      'application/pdf': ['.pdf']
    },
    multiple: false,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false)
  });
  
  return (
    <div 
      {...getRootProps()} 
      className={`dropzone-prisma ${isDragActive ? 'active' : ''}`}
    >
      <input {...getInputProps()} />
      <div className="dropzone-content">
        <Upload className="w-12 h-12 mx-auto mb-4 text-prisma-primary" />
        <h3 className="text-lg font-semibold mb-2">
          Subir Factura
        </h3>
        <p className="text-gray-600 text-sm mb-4">
          Arrastra tu archivo aquí o haz clic para seleccionar
        </p>
        <p className="text-xs text-gray-500">
          Soporta: JPG, PNG, GIF, PDF (Máx. 50MB)
        </p>
        
        {uploadProgress > 0 && (
          <div className="mt-4 w-full">
            <div className="progress-prisma">
              <div 
                className="progress-prisma-fill"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-sm mt-2">{uploadProgress}% completado</p>
          </div>
        )}
      </div>
    </div>
  );
};
```

#### 2. ProcessingSteps Component
```javascript
const ProcessingSteps = ({ currentStep, isProcessing }) => {
  const steps = [
    { id: 'upload', label: 'Subir Archivo', icon: Upload },
    { id: 'ocr', label: 'Extraer Texto', icon: Eye },
    { id: 'ai', label: 'Procesar IA', icon: Brain },
    { id: 'results', label: 'Mostrar Datos', icon: CheckCircle }
  ];
  
  return (
    <div className="flex justify-between items-center mb-8">
      {steps.map((step, index) => {
        const Icon = step.icon;
        const isActive = currentStep === step.id;
        const isCompleted = steps.findIndex(s => s.id === currentStep) > index;
        
        return (
          <div key={step.id} className="flex flex-col items-center">
            <div className={`
              w-12 h-12 rounded-full flex items-center justify-center mb-2
              ${isActive ? 'bg-prisma-primary text-white animate-pulse-soft' : ''}
              ${isCompleted ? 'bg-prisma-success text-white' : ''}
              ${!isActive && !isCompleted ? 'bg-gray-200 text-gray-400' : ''}
            `}>
              {isProcessing && isActive ? (
                <div className="spinner-prisma w-6 h-6" />
              ) : (
                <Icon className="w-6 h-6" />
              )}
            </div>
            <span className={`text-sm font-medium ${
              isActive || isCompleted ? 'text-prisma-primary' : 'text-gray-400'
            }`}>
              {step.label}
            </span>
            
            {index < steps.length - 1 && (
              <div className={`
                absolute w-full h-0.5 top-6 left-1/2 transform -translate-y-1/2
                ${isCompleted ? 'bg-prisma-success' : 'bg-gray-200'}
              `} style={{ width: 'calc(100% - 48px)', marginLeft: '24px' }} />
            )}
          </div>
        );
      })}
    </div>
  );
};
```

#### 3. InvoiceDataDisplay Component
```javascript
const InvoiceDataDisplay = ({ data, confidence }) => {
  const getConfidenceColor = (conf) => {
    if (conf >= 90) return 'text-green-600 bg-green-100';
    if (conf >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };
  
  const getConfidenceIcon = (conf) => {
    if (conf >= 90) return CheckCircle;
    if (conf >= 70) return AlertCircle;
    return XCircle;
  };
  
  const ConfidenceIcon = getConfidenceIcon(confidence);
  
  return (
    <div className="space-y-6">
      {/* Header con confianza */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-prisma-primary">
          Datos Extraídos
        </h2>
        <div className={`
          flex items-center gap-2 px-4 py-2 rounded-full
          ${getConfidenceColor(confidence)}
        `}>
          <ConfidenceIcon className="w-5 h-5" />
          <span className="font-semibold">
            Confianza: {confidence}%
          </span>
        </div>
      </div>
      
      {/* Grid de datos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <DataCard
          title="Empresa"
          value={data.empresa}
          icon={Building}
          isValid={!!data.empresa}
        />
        <DataCard
          title="Monto Total"
          value={data.monto ? `$${data.monto}` : 'No detectado'}
          icon={DollarSign}
          isValid={!!data.monto}
        />
        <DataCard
          title="Fecha Vencimiento"
          value={data.fechaVencimiento || 'No detectado'}
          icon={Calendar}
          isValid={!!data.fechaVencimiento}
        />
        <DataCard
          title="Código Cliente"
          value={data.codigoCliente || 'No detectado'}
          icon={Hash}
          isValid={!!data.codigoCliente}
        />
      </div>
      
      {/* Acciones */}
      <div className="flex gap-4 justify-center">
        <button 
          className="btn-prisma btn-prisma-primary"
          onClick={() => downloadData(data)}
        >
          <Download className="w-5 h-5" />
          Exportar Datos
        </button>
        <button 
          className="btn-prisma btn-prisma-secondary"
          onClick={() => processAnother()}
        >
          <RefreshCw className="w-5 h-5" />
          Procesar Otro
        </button>
      </div>
    </div>
  );
};

const DataCard = ({ title, value, icon: Icon, isValid }) => (
  <div className="data-card">
    <div className="flex items-start gap-3">
      <div className={`
        p-2 rounded-lg
        ${isValid ? 'bg-prisma-primary/10 text-prisma-primary' : 'bg-gray-100 text-gray-400'}
      `}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-medium text-gray-600 mb-1">
          {title}
        </h3>
        <p className={`text-lg font-semibold truncate ${
          isValid ? 'text-gray-900' : 'text-gray-400'
        }`}>
          {value}
        </p>
      </div>
    </div>
  </div>
);
```

---

## ⚡ OPTIMIZACIONES DE PERFORMANCE

### 1. Lazy Loading de Componentes
```javascript
// Carga dinámica de componentes pesados
const InvoiceDataDisplay = React.lazy(() => import('./InvoiceDataDisplay'));
const ProcessingSteps = React.lazy(() => import('./ProcessingSteps'));

// Uso con Suspense
<Suspense fallback={<div className="spinner-prisma" />}>
  <InvoiceDataDisplay data={data} confidence={confidence} />
</Suspense>
```

### 2. Memoización de Componentes
```javascript
// Evitar re-renders innecesarios
const DataCard = React.memo(({ title, value, icon, isValid }) => {
  return (
    <div className="data-card">
      {/* Contenido del componente */}
    </div>
  );
});

// Memoización de callbacks
const handleFileUpload = useCallback(async (file) => {
  // Lógica de upload
}, []);
```

### 3. Optimización de Imágenes
```javascript
// Redimensionamiento progresivo
const optimizeImageForOCR = async (imagePath) => {
  const sizes = [800, 1200, 1600]; // Diferentes resoluciones
  
  for (const targetWidth of sizes) {
    try {
      const result = await processImageAtSize(imagePath, targetWidth);
      if (result.confidence > 80) return result; // Usar primera con buena confianza
    } catch (error) {
      continue; // Intentar siguiente tamaño
    }
  }
  
  // Fallback con máxima resolución
  return processImageAtSize(imagePath, 2400);
};
```

### 4. Cache de Resultados
```javascript
// Cache en memoria para evitar reprocesamiento
const resultCache = new Map();

const getCachedResult = (fileHash) => {
  return resultCache.get(fileHash);
};

const setCachedResult = (fileHash, result) => {
  // Límite de cache: 100 elementos
  if (resultCache.size >= 100) {
    const firstKey = resultCache.keys().next().value;
    resultCache.delete(firstKey);
  }
  resultCache.set(fileHash, result);
};
```

---

## 🔧 CONFIGURACIÓN Y PERSONALIZACIÓN

### Variables de Entorno

```bash
# server/.env
NODE_ENV=development
PORT=5001
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads
AUTO_CLEANUP=true
TESSERACT_CACHE_PATH=./cache
OCR_TIMEOUT=60000
POPPLER_PATH=/usr/bin
DEBUG_OCR=false
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=100
```

### Configuración de OCR Personalizada

```javascript
// server/config/ocr.config.js
module.exports = {
  tesseract: {
    // Configuración estándar
    standard: {
      tessedit_pageseg_mode: Tesseract.PSM.AUTO,
      tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
      tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,-/:$()[]{}ñÑáéíóúÁÉÍÓÚ ',
    },
    
    // Configuración para imágenes de baja calidad
    highQuality: {
      tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK,
      textord_noise_normratio: 2,
      textord_noise_sizelimit: 0.5,
      textord_noise_translimit: 16,
    },
    
    // Configuración específica para facturas
    invoice: {
      tessedit_pageseg_mode: Tesseract.PSM.SINGLE_COLUMN,
      preserve_interword_spaces: 1,
      textord_min_linesize: 2.5,
    }
  },
  
  // Configuración de preprocesamiento
  preprocessing: {
    enableEnhancement: true,
    targetDPI: 150,
    maxWidth: 1600,
    contrastBoost: 1.2,
    brightnessAdjust: 1.1,
    sharpenRadius: 1.0
  }
};
```

---

*Documentación funcional completa - OCR PRISMA - Julio 2025*
