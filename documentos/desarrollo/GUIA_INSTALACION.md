# 🛠️ GUÍA COMPLETA DE INSTALACIÓN - OCR PRISMA

## 📋 Requisitos del Sistema

### Hardware Mínimo
- **CPU**: Intel i3 / AMD Ryzen 3 o superior
- **RAM**: 4GB mínimo (8GB recomendado)
- **Almacenamiento**: 2GB espacio libre
- **Internet**: Para descarga de dependencias

### Software Base
- **Node.js**: Versión 16.x o superior
- **npm**: Versión 8.x o superior (incluido con Node.js)
- **Git**: Para clonado del repositorio
- **Visual Studio Code**: Recomendado para desarrollo

### Sistemas Operativos Soportados
- ✅ **Windows 10/11** (Desarrollo principal)
- ✅ **macOS 10.15+** (Compatible)
- ✅ **Ubuntu 20.04+** (Para deployment)
- ✅ **Docker** (Containerización)

---

## 🚀 Instalación Paso a Paso

### 1. Instalación de Node.js

#### Windows
```bash
# Descargar desde https://nodejs.org
# Instalar versión LTS (Long Term Support)
# Verificar instalación
node --version  # Debe mostrar v16.x.x o superior
npm --version   # Debe mostrar v8.x.x o superior
```

#### macOS
```bash
# Usando Homebrew (recomendado)
brew install node@18

# O descargar desde https://nodejs.org
```

#### Ubuntu/Linux
```bash
# Usando NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verificar
node --version
npm --version
```

### 2. Instalación de Poppler (Para PDFs)

#### Windows
```bash
# Opción 1: Winget (Windows Package Manager)
winget install poppler

# Opción 2: Manual
# 1. Descargar desde: https://github.com/oschwartz10612/poppler-windows/releases/
# 2. Extraer a C:\Program Files\poppler-xx.xx.x\
# 3. Añadir a PATH: C:\Program Files\poppler-xx.xx.x\Library\bin\

# Verificar instalación
pdftoppm -h  # Debe mostrar help del comando
```

#### macOS
```bash
# Usando Homebrew
brew install poppler

# Verificar
pdftoppm -h
```

#### Ubuntu/Linux
```bash
# Instalar Poppler utils
sudo apt-get update
sudo apt-get install poppler-utils

# Verificar
pdftoppm -h
```

### 3. Clonado del Repositorio

```bash
# Clonar desde GitHub
git clone https://github.com/miguel-maidana-tsoft/ocrprisma.git

# Navegar al directorio
cd ocrprisma

# Verificar contenido
ls -la
```

### 4. Instalación de Dependencias

#### Método Automático (Recomendado)
```bash
# Script que instala todo automáticamente
npm run install-all

# Esto ejecuta:
# 1. npm install (dependencias raíz)
# 2. cd server && npm install (dependencias backend)
# 3. cd client && npm install (dependencias frontend)
```

#### Método Manual
```bash
# Instalar dependencias del servidor
cd server
npm install

# Instalar dependencias del cliente
cd ../client
npm install

# Volver a la raíz
cd ..
```

### 5. Configuración de Variables de Entorno

```bash
# Crear archivo .env en la carpeta server
cd server
echo "NODE_ENV=development
PORT=5001
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads
AUTO_CLEANUP=true" > .env
```

### 6. Verificación de Instalación

#### Test de Health Check
```bash
# Ejecutar test de salud del sistema
cd server
node test/test-health.js

# Debería mostrar:
# ✅ Node.js: OK
# ✅ Tesseract.js: OK
# ✅ Sharp: OK
# ✅ Poppler: OK
# ✅ Sistema listo para funcionar
```

#### Test de OCR Completo
```bash
# Test con imagen de ejemplo
node test/demo-completa.js

# Debería procesar imagen de EDESUR y mostrar datos extraídos
```

---

## 🔧 Configuración Avanzada

### Configuración de Tesseract

#### Modelos de Idioma
```bash
# Los modelos se descargan automáticamente
# Ubicación: node_modules/tesseract.js-core/
# Idiomas incluidos:
# - spa.traineddata (Español)
# - eng.traineddata (Inglés)
```

#### Configuración Custom OCR
```javascript
// server/services/ocrService.js - Personalizar configuración
const customTesseractOptions = {
  logger: (m) => console.log(m),
  tessedit_pageseg_mode: Tesseract.PSM.AUTO,
  tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
  tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,-/:$()[]{}ñÑáéíóúÁÉÍÓÚ ',
  // Personalizar según necesidades específicas
};
```

### Configuración de Sharp (Imágenes)

```javascript
// Configuración de procesamiento de imágenes
const sharpConfig = {
  limitInputPixels: 268402689, // ~16K x 16K max
  sequentialRead: true,
  density: 150, // DPI para conversión PDF
  pages: -1, // Todas las páginas PDF
};
```

### Configuración de Poppler

```bash
# Variables de entorno para Poppler (opcional)
export POPPLER_PATH="/usr/bin"  # Linux/macOS
set POPPLER_PATH="C:\Program Files\poppler-24.08.0\Library\bin"  # Windows

# Configuración en código
const popplerPath = process.env.POPPLER_PATH || 
  "C:\\Program Files\\poppler-24.08.0\\Library\\bin\\pdftoppm.exe";
```

---

## 🚀 Ejecución del Sistema

### Desarrollo (Modo Dev)

#### Opción 1: Ejecutar Todo Automáticamente
```bash
# Desde la raíz del proyecto
npm run dev

# Esto inicia:
# - Backend en puerto 5001
# - Frontend en puerto 3000
# - Hot reload habilitado
# - Logs en tiempo real
```

#### Opción 2: Ejecutar Separado
```bash
# Terminal 1: Backend
cd server
npm run dev

# Terminal 2: Frontend
cd client
npm start
```

### Producción

```bash
# Build del frontend
cd client
npm run build

# Ejecutar servidor
cd ../server
npm start

# El servidor sirve archivos estáticos del build
```

### URLs de Acceso

```
Frontend: http://localhost:3000
Backend API: http://localhost:5001
Health Check: http://localhost:5001/health
API Docs: http://localhost:5001/api-docs
```

---

## 🧪 Testing y Validación

### Tests Unitarios

```bash
# Ejecutar todos los tests
cd server
npm test

# Tests específicos
node test/ocrService.test.js
node test/test-health.js
node test/test-pdf-directo.js
```

### Tests de Integración

```bash
# Test completo del sistema
node test/demo-completa.js

# Test con archivos específicos
node test/test-factura-real.js
```

### Validación de Performance

```bash
# Benchmark de OCR
node test/benchmark-ocr.js

# Debería mostrar:
# ⏱️ Tiempo promedio por imagen: ~2.1s
# 🎯 Accuracy promedio: ~97.8%
# 💾 Uso de memoria: <512MB
```

---

## 🐛 Troubleshooting

### Problemas Comunes

#### 1. Error "pdftoppm not found"
```bash
# Problema: Poppler no está en PATH
# Solución Windows:
where pdftoppm  # Verificar si está instalado
# Si no está, instalar con: winget install poppler

# Solución Linux/macOS:
which pdftoppm  # Verificar instalación
sudo apt-get install poppler-utils  # Ubuntu
brew install poppler  # macOS
```

#### 2. Error "Cannot resolve module tesseract.js"
```bash
# Problema: Dependencias no instaladas correctamente
# Solución:
cd server
rm -rf node_modules package-lock.json
npm install
```

#### 3. Error "Port 3000 already in use"
```bash
# Problema: Puerto ocupado
# Solución 1: Cambiar puerto
export PORT=3001  # Linux/macOS
set PORT=3001     # Windows

# Solución 2: Matar proceso
lsof -ti:3000 | xargs kill -9  # Linux/macOS
netstat -ano | findstr :3000   # Windows (luego taskkill /PID xxxx /F)
```

#### 4. Error de memoria con archivos grandes
```bash
# Problema: Archivos PDF muy grandes
# Solución: Aumentar límite de memoria Node.js
node --max-old-space-size=4096 index.js
```

#### 5. OCR con baja accuracy
```bash
# Problema: Imagen de baja calidad
# Solución: Verificar preprocesamiento
# 1. Revisar resolución de imagen (mínimo 800px ancho)
# 2. Verificar contraste y brillo
# 3. Comprobar que esté en español/inglés
```

### Logs y Debugging

#### Habilitar Logs Detallados
```bash
# Variables de entorno para debugging
export DEBUG=*                    # Todos los logs
export OCR_DEBUG=true             # Logs específicos de OCR
export TESSERACT_DEBUG=true       # Logs de Tesseract
```

#### Ubicación de Logs
```
server/logs/
├── error.log          # Errores del sistema
├── combined.log       # Todos los logs
├── access.log         # Logs de acceso HTTP
└── ocr.log           # Logs específicos de OCR
```

#### Monitoreo en Tiempo Real
```bash
# Seguir logs en tiempo real
tail -f server/logs/combined.log

# Filtrar solo errores
tail -f server/logs/error.log
```

---

## 🔧 Optimización y Tune-up

### Optimización de Performance

#### 1. Configuración de Node.js
```bash
# Variables de entorno para production
export NODE_ENV=production
export UV_THREADPOOL_SIZE=16       # Aumentar pool de threads
export NODE_OPTIONS="--max-old-space-size=2048"  # 2GB RAM max
```

#### 2. Optimización de Tesseract
```javascript
// Configuración optimizada para producción
const productionConfig = {
  tessedit_pageseg_mode: Tesseract.PSM.AUTO,
  tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
  tessjs_create_hocr: '0',          // Deshabilitar HOCR
  tessjs_create_tsv: '0',           // Deshabilitar TSV
  tessjs_create_box: '0',           // Deshabilitar BOX
  tessjs_create_unlv: '0',          // Deshabilitar UNLV
  tessjs_create_osd: '0',           // Deshabilitar OSD
};
```

#### 3. Configuración de Sharp
```javascript
// Configuración optimizada para imágenes
sharp.cache({ items: 100, memory: 50, files: 20 });
sharp.concurrency(4); // Limitar procesamiento concurrente
```

### Monitoreo de Sistema

#### 1. Métricas de Performance
```javascript
// Middleware de métricas
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${duration}ms`);
  });
  next();
});
```

#### 2. Health Checks Automáticos
```bash
# Crear script de monitoreo
# scripts/health-monitor.sh
#!/bin/bash
while true; do
  curl -f http://localhost:5001/health || echo "Service down!"
  sleep 60
done
```

---

## 📦 Deployment

### Preparación para Producción

```bash
# 1. Build del frontend
cd client
npm run build

# 2. Configurar variables de entorno
cd ../server
echo "NODE_ENV=production
PORT=5001
MAX_FILE_SIZE=52428800" > .env.production

# 3. Instalar solo dependencias de producción
npm install --only=production

# 4. Ejecutar
npm start
```

### Docker (Opcional)

```bash
# Build de imagen Docker
docker build -t ocrprisma .

# Ejecutar contenedor
docker run -p 5001:5001 ocrprisma

# Con variables de entorno
docker run -p 5001:5001 -e NODE_ENV=production ocrprisma
```

---

*Guía completa de instalación - OCR PRISMA - Julio 2025*
