# 🛠️ Guía de Instalación Completa - PRISMA OCR

Esta guía te llevará paso a paso para instalar y configurar el sistema PRISMA OCR en tu ambiente de desarrollo o producción.

## 📋 Índice

- [⚡ Instalación Rápida](#-instalación-rápida)
- [🔧 Instalación Detallada](#-instalación-detallada)
- [🌍 Variables de Entorno](#-variables-de-entorno)
- [🐳 Docker (Opcional)](#-docker-opcional)
- [🚀 Despliegue en Producción](#-despliegue-en-producción)
- [Verificación de Instalación](#-verificación-de-instalación)
- [🐛 Troubleshooting](#-troubleshooting)

## ⚡ Instalación Rápida

### Para Desarrolladores (5 minutos)

```bash
# 1. Clonar repositorio
git clone <repository-url>
cd OCRPRISMA

# 2. Instalar todo
npm run install-all

# 3. Iniciar desarrollo
npm run dev

# 4. Abrir Swagger UI
# http://localhost:5002/api/commercial/docs/
```

### Verificación Rápida

```bash
# Probar API
curl -H "X-API-Key: PRISMA_DEMO_2025" http://localhost:5002/api/commercial/health

# Respuesta esperada:
# {"status":"OK","service":"PRISMA Commercial OCR API","version":"1.0.0"}
```

---

##Instalación Detallada

### 1. 📋 Requisitos del Sistema

#### Software Base

```bash
Node.js >= 18.0.0
npm >= 9.0.0
Git >= 2.30
```

#### Dependencias del Sistema (Windows)

```bash
# Tesseract OCR (REQUERIDO)
- Descargar desde: https://github.com/UB-Mannheim/tesseract/wiki
- Instalar en: C:\Program Files\Tesseract-OCR\
- Agregar al PATH del sistema

# Poppler Utils (para PDFs)
- Descargar desde: https://poppler.freedesktop.org/
- Extraer en: C:\poppler\
- Agregar C:\poppler\poppler-24.08.0\Library\bin\ al PATH

# Visual C++ Redistributable
- Instalar Microsoft Visual C++ 2015-2022 Redistributable
```

#### Verificar Instalación de Dependencias

```bash
# Verificar Node.js
node --version  # >= 18.0.0

# Verificar npm
npm --version   # >= 9.0.0

# Verificar Tesseract
tesseract --version

# Verificar Poppler (pdftoppm)
pdftoppm -v
```

### 2. 🗂️ Clonar y Configurar Proyecto

```bash
# Clonar repositorio
git clone <repository-url>
cd OCRPRISMA

# Verificar estructura
ls -la
# Debería mostrar: client/, server/, package.json, README.md
```

### 3. 📦 Instalación de Dependencias

#### Instalar Todo (Recomendado)

```bash
npm run install-all
```

#### O Instalar por Separado

```bash
# Backend
cd server
npm install
cd ..

# Frontend
cd client
npm install
cd ..
```

#### Verificar Instalación

```bash
# Verificar dependencias del servidor
cd server
npm list tesseract.js multer express sqlite3
cd ..

# Verificar dependencias del cliente
cd client
npm list react axios tailwindcss
cd ..
```

### 4. 🗄️ Configurar Base de Datos

La base de datos SQLite se inicializa automáticamente, pero puedes verificar:

```bash
# Inicializar manualmente si es necesario
cd server
npm run init-db  # Si existe este script
cd ..
```

### 5. 📁 Configurar Directorios

```bash
# Crear directorios necesarios
mkdir -p server/uploads
mkdir -p server/logs
mkdir -p server/database

# Verificar permisos (Linux/Mac)
chmod 755 server/uploads
chmod 755 server/logs
```

### 6. 🚀 Primera Ejecución

```bash
# Iniciar en modo desarrollo
npm run dev

# Logs esperados:
# 🚀 Servidor ejecutándose en puerto 5002
# 🚀 Inicializando OCR Service Enhanced...
#  OCR Service Enhanced inicializado correctamente
# 📊 Total empresas en BD: 10
```

---

## 🌍 Variables de Entorno

### Archivo de Configuración del Servidor

Crear `server/.env`:

```bash
# === CONFIGURACIÓN BÁSICA ===
NODE_ENV=development
PORT=5002

# === OCR CONFIGURACIÓN ===
OCR_LANGUAGE=spa+eng
TESSERACT_PATH=auto
OCR_CONFIDENCE_THRESHOLD=60

# === UPLOAD CONFIGURACIÓN ===
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads
ALLOWED_MIME_TYPES=image/jpeg,image/png,image/webp,image/tiff,application/pdf

# === BASE DE DATOS ===
DATABASE_PATH=./database/prisma.db
AUTO_CREATE_DB=true

# === SEGURIDAD ===
API_KEYS=PRISMA_DEMO_2025,CLIENTE_TEST_KEY,POSTMAN_TEST_KEY
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=900000

# === LOGGING ===
ENABLE_DETAILED_LOGS=true
LOG_LEVEL=info
LOG_TO_FILE=false

# === CORS ===
CORS_ORIGIN=http://localhost:3000
CORS_CREDENTIALS=true

# === CLEANUP ===
AUTO_CLEANUP_UPLOADS=true
CLEANUP_INTERVAL=300000
MAX_UPLOAD_AGE=3600000
```

### Archivo de Configuración del Cliente

Crear `client/.env`:

```bash
REACT_APP_API_URL=http://localhost:5002
REACT_APP_API_BASE_PATH=/api/commercial
REACT_APP_DEFAULT_API_KEY=PRISMA_DEMO_2025
REACT_APP_ENABLE_DEBUG=true
```

### Variables de Entorno del Sistema (Windows)

```bash
# Agregar al PATH del sistema:
C:\Program Files\Tesseract-OCR\
C:\poppler\poppler-24.08.0\Library\bin\

# Variable TESSDATA_PREFIX (si es necesario)
TESSDATA_PREFIX=C:\Program Files\Tesseract-OCR\tessdata
```

---

## 🐳 Docker (Opcional)

### Dockerfile del Servidor

Crear `server/Dockerfile`:

```dockerfile
FROM node:18-alpine

# Instalar dependencias del sistema
RUN apk add --no-cache \
    tesseract-ocr \
    tesseract-ocr-data-spa \
    tesseract-ocr-data-eng \
    poppler-utils \
    imagemagick

WORKDIR /app

# Copiar archivos de configuración
COPY package*.json ./
RUN npm install --only=production

# Copiar código fuente
COPY . .

# Crear directorios
RUN mkdir -p uploads logs database

EXPOSE 5002

CMD ["npm", "start"]
```

### Docker Compose

Crear `docker-compose.yml`:

```yaml
version: "3.8"
services:
  prisma-ocr-server:
    build: ./server
    ports:
      - "5002:5002"
    environment:
      - NODE_ENV=production
      - PORT=5002
    volumes:
      - ./server/uploads:/app/uploads
      - ./server/database:/app/database
      - ./server/logs:/app/logs
    restart: unless-stopped

  prisma-ocr-client:
    build: ./client
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_API_URL=http://localhost:5002
    depends_on:
      - prisma-ocr-server
    restart: unless-stopped
```

### Ejecutar con Docker

```bash
# Construir y ejecutar
docker-compose up --build

# En segundo plano
docker-compose up -d

# Ver logs
docker-compose logs -f prisma-ocr-server
```

---

## 🚀 Despliegue en Producción

### 1. Preparar Entorno de Producción

```bash
# Variables de entorno de producción
NODE_ENV=production
PORT=5002
CORS_ORIGIN=https://tu-dominio.com
ENABLE_DETAILED_LOGS=false
LOG_TO_FILE=true
AUTO_CLEANUP_UPLOADS=true
```

### 2. Build del Cliente

```bash
cd client
npm run build
cd ..
```

### 3. Configurar Servidor Web (Nginx)

```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    # Cliente React
    location / {
        root /path/to/OCRPRISMA/client/build;
        try_files $uri $uri/ /index.html;
    }

    # API Backend
    location /api/ {
        proxy_pass http://localhost:5002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Límites para uploads
        client_max_body_size 50M;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
}
```

### 4. Process Manager (PM2)

```bash
# Instalar PM2
npm install -g pm2

# Configurar ecosystem
```

Crear `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [
    {
      name: "prisma-ocr-api",
      script: "./server/index.js",
      instances: "max",
      exec_mode: "cluster",
      env: {
        NODE_ENV: "development",
        PORT: 5002,
      },
      env_production: {
        NODE_ENV: "production",
        PORT: 5002,
      },
      error_file: "./logs/err.log",
      out_file: "./logs/out.log",
      log_file: "./logs/combined.log",
      time: true,
      max_memory_restart: "1G",
      restart_delay: 4000,
    },
  ],
};
```

```bash
# Iniciar con PM2
pm2 start ecosystem.config.js --env production

# Configurar auto-start
pm2 startup
pm2 save
```

### 5. SSL/HTTPS (Certbot)

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx

# Obtener certificado
sudo certbot --nginx -d tu-dominio.com

# Auto-renovación
sudo crontab -e
# Agregar: 0 12 * * * /usr/bin/certbot renew --quiet
```

---

## Verificación de Instalación

### Tests Básicos de Funcionalidad

```bash
# 1. Health Check
curl -H "X-API-Key: PRISMA_DEMO_2025" \
     http://localhost:5002/api/commercial/health

# 2. Info del Servicio
curl -H "X-API-Key: PRISMA_DEMO_2025" \
     http://localhost:5002/api/commercial/info

# 3. Lista de Empresas
curl -H "X-API-Key: PRISMA_DEMO_2025" \
     http://localhost:5002/api/commercial/empresas

# 4. Test de Upload
curl -X POST \
     -H "X-API-Key: PRISMA_DEMO_2025" \
     -F "invoice=@client/test-images/edesurImagen.jpeg" \
     http://localhost:5002/api/commercial/test-upload
```

### Verificación del Frontend

```bash
# Abrir en navegador
http://localhost:3000

# Verificar que carga correctamente
# Verificar conexión con API
# Probar upload de archivo
```

### Verificación de Swagger UI

```bash
# Abrir Swagger UI
http://localhost:5002/api/commercial/docs/

# Verificar que todos los endpoints aparezcan
# Probar autenticación con API Key
# Ejecutar test de cada endpoint
```

### Logs a Verificar

```bash
# Logs de inicio exitoso
🚀 Servidor ejecutándose en puerto 5002
 OCR Service Enhanced inicializado correctamente
📊 Total empresas en BD: 10

# Logs de procesamiento OCR
[REQUEST] Iniciando procesamiento OCR
 [MULTER SUCCESS] Archivo procesado: SÍ
[COMMERCIAL] Procesando factura para API Key: PRISMA_DEMO_2025
 [COMMERCIAL] Procesamiento exitoso
```

---

## 🐛 Troubleshooting

### Problemas Comunes de Instalación

#### Error: "tesseract not found"

```bash
# Windows
# 1. Verificar instalación de Tesseract
tesseract --version

# 2. Si no está instalado:
# Descargar de: https://github.com/UB-Mannheim/tesseract/wiki
# Instalar y agregar al PATH

# 3. Verificar PATH
echo $PATH | grep -i tesseract

# 4. Reiniciar terminal/sistema
```

#### Error: "pdftoppm not found"

```bash
# Windows
# 1. Verificar instalación de Poppler
pdftoppm -v

# 2. Si no está instalado:
# Descargar poppler-utils para Windows
# Extraer en C:\poppler\
# Agregar al PATH: C:\poppler\poppler-XX.X.X\Library\bin\

# 3. Verificar PATH
where pdftoppm
```

#### Error: "Cannot find module 'xyz'"

```bash
# Limpiar cache de npm
npm cache clean --force

# Eliminar node_modules y reinstalar
rm -rf node_modules package-lock.json
npm install

# O específicamente por proyecto
cd server
rm -rf node_modules package-lock.json
npm install
cd ../client
rm -rf node_modules package-lock.json
npm install
```

#### Error: "Port 5002 already in use"

```bash
# Encontrar proceso usando el puerto
# Windows
netstat -ano | findstr :5002
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5002
kill -9 <PID>

# O cambiar puerto en .env
PORT=5003
```

#### Error: "EACCES: permission denied"

```bash
# Verificar permisos de directorios
ls -la server/

# Corregir permisos (Linux/Mac)
chmod -R 755 server/uploads
chmod -R 755 server/logs
chmod -R 755 server/database

# Windows: Ejecutar como administrador o verificar permisos de carpeta
```

#### Error: "Database locked" o problemas SQLite

```bash
# Verificar que no hay procesos usando la BD
lsof server/database/prisma.db

# Eliminar archivo de BD para recrear
rm server/database/prisma.db

# Reiniciar servidor (se crea automáticamente)
npm run dev
```

#### Problemas de Performance/Memoria

```bash
# Aumentar memoria para Node.js
export NODE_OPTIONS="--max-old-space-size=4096"

# O en package.json
"scripts": {
  "start": "node --max-old-space-size=4096 index.js"
}

# Verificar memoria disponible
free -h  # Linux
wmic OS get TotalVisibleMemorySize /value  # Windows
```

### Herramientas de Debugging

```bash
# Habilitar debug detallado
DEBUG=* npm run dev

# Solo errores de OCR
DEBUG=ocr:* npm run dev

# Logs específicos del servidor
NODE_ENV=development npm run dev 2>&1 | grep -E "(ERROR|WARN|🔍|❌|)"
```

### Verificación de Componentes

```bash
# Test individual de Tesseract
node -e "
const Tesseract = require('tesseract.js');
Tesseract.recognize('client/test-images/edesurImagen.jpeg', 'spa+eng')
  .then(result => console.log('OCR OK:', result.data.text.substring(0, 100)))
  .catch(err => console.error('OCR Error:', err));
"

# Test de base de datos
node -e "
const DatabaseService = require('./server/services/databaseService');
const db = new DatabaseService();
db.init().then(() => {
  console.log('DB OK');
  return db.getAllEmpresas();
}).then(empresas => {
  console.log('Empresas cargadas:', empresas.length);
}).catch(err => console.error('DB Error:', err));
"
```

---

## Checklist Final de Instalación

```bash
□ Node.js >= 18.0.0 instalado
□ npm >= 9.0.0 instalado
□ Git instalado
□ Tesseract OCR instalado y en PATH
□ Poppler Utils instalado y en PATH (para PDFs)
□ Repositorio clonado correctamente
□ Dependencias del servidor instaladas (npm install)
□ Dependencias del cliente instaladas (npm install)
□ Variables de entorno configuradas (.env)
□ Directorios necesarios creados
□ Base de datos inicializada automáticamente
□ Servidor inicia correctamente (puerto 5002)
□ Cliente inicia correctamente (puerto 3000)
□ Health check responde OK
□ Swagger UI accesible y funcional
□ Test de upload funciona
□ OCR procesa imágenes correctamente
□ Logs no muestran errores críticos
```

---

**🎉 ¡Instalación Completada!**

Si todos los checks pasan, tu instalación está lista. Puedes proceder a usar la API o realizar pruebas más avanzadas.

**Próximos pasos recomendados:**

- [📚 Leer la Guía de API](./API.md)
- [🏗️ Entender la Arquitectura](./ARCHITECTURE.md)
- [🧪 Ejecutar Tests](./TESTING.md)
- [🚀 Desplegar en Producción](./DEPLOYMENT.md)

**¿Necesitas ayuda?**

- Revisa la sección de [Troubleshooting](#-troubleshooting)
- Consulta el [README principal](../README.md)
- Abre un issue en GitHub con los logs del error
