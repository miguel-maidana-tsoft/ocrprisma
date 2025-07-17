# 🛠️ DESARROLLO - OCR PRISMA

## 📁 Documentación de Desarrollo

Esta carpeta contiene toda la documentación técnica relacionada con el desarrollo del proyecto.

### 📂 Archivos Disponibles

1. **`GUIA_INSTALACION.md`** - Guía completa de instalación y configuración
2. **`DOCS_ORIGINAL.md`** - Documentación técnica original del sistema
3. **`DOCUMENTACION_COMPLETA_ORIGINAL.md`** - Documentación maestra original
4. **`API_DOCUMENTATION.md`** - Documentación de la API REST
5. **`TESTING_GUIDE.md`** - Guía de testing y debugging

### 🎯 Para Desarrolladores

#### Requisitos
- Node.js 16+
- npm 8+
- Poppler Utils
- 4GB RAM mínimo

#### Instalación Rápida
```bash
npm run install-all
npm run dev
```

#### Estructura del Código
```
server/          # Backend Node.js + Express
client/          # Frontend React + Tailwind
documentos/      # Documentación unificada
funcionalidad/   # Documentación funcional
```

#### Testing
```bash
npm test                    # Tests unitarios
node test/demo-completa.js  # Demo completo
node test/test-health.js    # Health check
```

### 🔧 Configuración de Desarrollo

#### Variables de Entorno
```bash
NODE_ENV=development
PORT=5001
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads
AUTO_CLEANUP=true
```

#### Debugging
```bash
export DEBUG=*
export OCR_DEBUG=true
export TESSERACT_DEBUG=true
```

---

*Documentación de desarrollo - OCR PRISMA - Julio 2025*
