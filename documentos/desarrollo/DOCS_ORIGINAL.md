# Documentación Técnica - OCR PRISMA

## Arquitectura del Sistema

### Backend (Node.js + Express)

- **Puerto**: 5001 (configurable)
- **Framework**: Express.js con middleware de seguridad
- **OCR**: Tesseract.js para reconocimiento de texto
- **PDF**: pdf2pic para conversión de PDF a imágenes
- **Procesamiento**: Sharp para optimización de imágenes

### Frontend (React + Tailwind CSS)

- **Puerto**: 3000 (desarrollo)
- **Estado**: React Hooks
- **Estilos**: Tailwind CSS + componentes personalizados
- **API**: Axios para comunicación con backend
- **UI**: Lucide React para iconos

## Flujo de Procesamiento

### 1. Carga de Archivo

```
Usuario → FileUpload → Validación → Multer → Almacenamiento temporal
```

### 2. Procesamiento OCR

```
Archivo → Preprocesamiento → Tesseract.js → Extracción de texto → IA → Datos estructurados
```

### 3. Extracción Inteligente

```javascript
// Patrones de detección
const patterns = {
  empresa: /AYSA|EDESUR|MOVISTAR/gi,
  codigo: /código.*([0-9]{6,20})/gi,
  monto: /total.*\$?\s*([0-9.,]+)/gi,
  fecha: /vence.*([0-9]{1,2}\/[0-9]{1,2}\/[0-9]{2,4})/gi,
};
```

## API Endpoints

### Upload

- `POST /api/upload` - Subir archivo
- `DELETE /api/upload/:fileId` - Eliminar archivo

### OCR

- `POST /api/ocr/process` - Procesar con OCR
- `POST /api/ocr/validate` - Validar datos
- `GET /api/ocr/companies` - Empresas soportadas

## Configuración de Desarrollo

### Variables de Entorno

```bash
NODE_ENV=development
PORT=5001
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads
AUTO_CLEANUP=true
```

### Instalación

```bash
npm run install-all  # Instala todas las dependencias
npm run dev          # Ejecuta frontend y backend
```

## Seguridad

### Rate Limiting

- 100 requests por IP cada 15 minutos
- Headers de seguridad con Helmet.js
- Validación de tipos de archivo
- Sanitización de inputs

### Archivos Temporales

- Limpieza automática cada hora
- Eliminación después de procesamiento
- No almacenamiento permanente de datos personales

## Rendimiento

### Optimizaciones de OCR

- Preprocesamiento de imágenes con Sharp
- Conversión a escala de grises
- Normalización de contraste
- Redimensionamiento óptimo

### Métricas Esperadas

- Tiempo de procesamiento: < 3 segundos
- Precisión: 80%+ en facturas comunes
- Tamaño máximo: 50MB por archivo

## Empresas Soportadas

### Servicios Públicos

- AYSA (Agua y Saneamientos)
- EDESUR (Electricidad Sur)
- EDENOR (Electricidad Norte)
- METROGAS (Gas)
- NATURGY (Gas)

### Telecomunicaciones

- MOVISTAR
- CLARO
- PERSONAL
- TELECENTRO
- FIBERTEL

## Estructura de Respuesta

### Datos Extraídos

```json
{
  "empresa": "AYSA",
  "codigo_pago": "839201837201",
  "monto": "5621.33",
  "vencimiento": "2025-08-15",
  "confidence": 85
}
```

### Validación

```json
{
  "valid": true,
  "errors": [],
  "warnings": ["El monto parece alto"],
  "data": { ... }
}
```

## Monitoreo y Logs

### Logs del Sistema

- Requests y responses
- Errores de procesamiento
- Métricas de rendimiento
- Estado de limpieza de archivos

### Health Check

```bash
GET /api/health
# Respuesta:
{
  "status": "OK",
  "timestamp": "2025-07-15T23:30:56.885Z",
  "uptime": 46.39
}
```

## Solución de Problemas

### Errores Comunes

1. **Puerto en uso**

   - Cambiar puerto en variables de entorno
   - Verificar procesos activos

2. **Archivos muy grandes**

   - Verificar límite MAX_FILE_SIZE
   - Optimizar imágenes antes de subir

3. **OCR no detecta texto**

   - Verificar calidad de imagen
   - Asegurar que el texto sea legible
   - Probar con diferentes resoluciones

4. **Memoria insuficiente**
   - Aumentar límites de Node.js
   - Optimizar imágenes de entrada
   - Reducir concurrent processes

### Debug Mode

```bash
NODE_ENV=development npm start
# Habilita logs detallados y conserva archivos temporales
```

## Mejoras Futuras

### Funcionalidades Planificadas

- Integración con Google Vision API
- Entrenamiento de modelo personalizado
- Soporte para más empresas
- API de pagos integrada
- Dashboard de analytics

### Optimizaciones

- Cache de resultados OCR
- Procesamiento en paralelo
- Compresión de imágenes
- CDN para archivos estáticos

---

**Desarrollado por**: Miguel Maidana - TSOFT  
**Fecha**: Julio 2025  
**Versión**: 1.0.0
