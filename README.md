# OCR PRISMA - Sistema de Procesamiento de Facturas

Sistema completo de OCR para extracción automática de datos de facturas usando Tesseract.js e IA.

## 🚀 Características

- **OCR Avanzado**: Procesamiento de imágenes y PDFs con Tesseract.js
- **IA Inteligente**: Extracción automática de datos clave (empresa, monto, vencimiento, código)
- **Interfaz Moderna**: UI intuitiva con React y Tailwind CSS
- **Tiempo Real**: Seguimiento del progreso de procesamiento
- **Validación**: Verificación automática de datos extraídos
- **Soporte Multi-formato**: JPG, PNG, GIF, PDF hasta 50MB
- **Empresas Argentinas**: Optimizado para AYSA, EDESUR, MOVISTAR, etc.

## 📋 Requisitos

- Node.js 16+
- npm o yarn
- 4GB RAM mínimo (para procesamiento OCR)

## 🛠️ Instalación

### 1. Clonar repositorio

```bash
git clone <url-del-repo>
cd OCRPRISMA
```

### 2. Instalar dependencias

```bash
npm run install-all
```

### 3. Configurar variables de entorno

```bash
# En la carpeta server
cp .env.example .env
```

### 4. Ejecutar en desarrollo

```bash
npm run dev
```

Esto iniciará:

- Backend en http://localhost:5000
- Frontend en http://localhost:3000

## 📁 Estructura del Proyecto

```
OCRPRISMA/
├── server/                 # Backend (Node.js + Express)
│   ├── routes/            # Rutas de API
│   ├── services/          # Servicios (OCR, IA)
│   ├── uploads/           # Archivos temporales
│   └── index.js           # Servidor principal
├── client/                # Frontend (React)
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   ├── services/      # Cliente API
│   │   └── App.js         # Componente principal
│   └── public/
└── package.json           # Scripts principales
```

## 🔧 API Endpoints

### Upload

- `POST /api/upload` - Subir archivo
- `DELETE /api/upload/:fileId` - Eliminar archivo

### OCR

- `POST /api/ocr/process` - Procesar archivo con OCR
- `POST /api/ocr/validate` - Validar datos extraídos
- `GET /api/ocr/companies` - Empresas soportadas

### Salud

- `GET /api/health` - Estado del servidor

## 📱 Uso

### 1. Cargar Archivo

- Arrastra y suelta o selecciona una factura
- Soporta imágenes y PDFs hasta 50MB

### 2. Procesamiento Automático

- El sistema extrae texto con OCR
- IA identifica datos clave automáticamente
- Progreso en tiempo real

### 3. Revisión y Corrección

- Revisa los datos extraídos
- Edita campos si es necesario
- Valida antes de continuar

### 4. Proceder al Pago

- Confirma datos válidos
- Integra con tu sistema de pagos

## 🏢 Empresas Soportadas

- **Servicios**: AYSA
- **Electricidad**: EDESUR, EDENOR
- **Telefonía**: MOVISTAR, CLARO, PERSONAL
- **Gas**: METROGAS, NATURGY
- **Internet/TV**: TELECENTRO, FIBERTEL

## ⚡ Rendimiento

- **Tiempo de procesamiento**: < 3 segundos promedio
- **Precisión**: 80%+ en facturas comunes
- **Tamaño máximo**: 50MB por archivo
- **Formatos**: JPG, PNG, GIF, PDF

## 🔒 Seguridad

- Rate limiting (100 requests/15min)
- Validación de tipos de archivo
- Limpieza automática de archivos temporales
- Headers de seguridad (Helmet.js)
- Sanitización de inputs

## 📊 Monitoreo

El sistema incluye:

- Logs detallados de procesamiento
- Métricas de tiempo de respuesta
- Tracking de errores
- Health check endpoint

## 🚀 Producción

### Variables de entorno importantes:

```bash
NODE_ENV=production
CORS_ORIGIN=https://tu-dominio.com
MAX_FILE_SIZE=52428800
AUTO_CLEANUP=true
```

### Build del frontend:

```bash
cd client && npm run build
```

### PM2 para el backend:

```bash
pm2 start server/index.js --name ocrprisma
```

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama feature (`git checkout -b feature/nueva-caracteristica`)
3. Commit tus cambios (`git commit -am 'Agregar nueva característica'`)
4. Push a la rama (`git push origin feature/nueva-caracteristica`)
5. Abre un Pull Request

## 📝 Licencia

MIT License - ver archivo LICENSE para detalles.

## 🐛 Reportar Problemas

Si encuentras algún problema:

1. Verifica que las dependencias estén instaladas correctamente
2. Revisa los logs del servidor en la consola
3. Asegúrate de que el archivo esté en formato soportado
4. Abre un issue en GitHub con detalles del error

## 📞 Soporte

Para soporte técnico o preguntas:

- Email: miguel.maidana@tsoft.com
- Issues: GitHub Issues
- Documentación: Wiki del proyecto

---

Desarrollado con ❤️ por Miguel Maidana - TSOFT
