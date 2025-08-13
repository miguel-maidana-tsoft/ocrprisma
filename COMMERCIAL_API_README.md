# PRISMA Commercial OCR API

API REST comercial para procesamiento automático de facturas mediante OCR e Inteligencia Artificial.

## 🎯 Propósito

Servicio diseñado para empresas "abonadas" de PRISMA que necesitan extraer datos automáticamente de facturas de servicios públicos.

## 📡 Endpoints Disponibles

### Base URL

```
http://localhost:5002/api/commercial
```

### Autenticación

Todas las requests requieren API Key:

- **Header**: `X-API-Key: YOUR_API_KEY`
- **Query Parameter**: `?api_key=YOUR_API_KEY`

### API Keys de Prueba

- `PRISMA_DEMO_2025`
- `CLIENTE_TEST_KEY`
- `POSTMAN_TEST_KEY`

---

## 🚀 Endpoints

### 1. Health Check

```http
GET /api/commercial/health
```

Verifica que el servicio esté operativo.

**Response:**

```json
{
  "status": "OK",
  "service": "PRISMA Commercial OCR API",
  "version": "1.0.0",
  "timestamp": "2025-08-08T18:45:00.000Z",
  "api_key": "PRISMA_DEMO_2025"
}
```

### 2. Service Info

```http
GET /api/commercial/info
```

Información detallada del servicio y formatos soportados.

### 3. Process Invoice (OCR) 🎯

```http
POST /api/commercial/ocr-process
Content-Type: multipart/form-data
```

**Request:**

- **File**: Campo `invoice` con imagen/PDF de la factura
- **Formatos soportados**: JPG, JPEG, PNG, WEBP, TIFF, PDF
- **Tamaño máximo**: 50MB

**Response exitosa (200):**

```json
{
  "id_cliente": "01234670",
  "sigla_empresa": "ESUR",
  "nombre_empresa": "Edesur",
  "monto_pagar": "29802.92",
  "fecha_vencimiento": "2025-07-25",
  "_metadata": {
    "procesamiento_tiempo_ms": 7234,
    "archivo_procesado": "factura.jpg",
    "tamaño_archivo_bytes": 175950,
    "api_key_usado": "PRISMA_DEMO_2025",
    "timestamp": "2025-08-08T18:45:00.000Z"
  }
}
```

**Errores comunes:**

```json
// 401 - Missing API Key
{
  "error": "API_KEY_MISSING",
  "message": "Se requiere API Key. Incluir en header 'X-API-Key' o query parameter 'api_key'"
}

// 403 - Invalid API Key
{
  "error": "API_KEY_INVALID",
  "message": "API Key inválida"
}

// 400 - Missing File
{
  "error": "FILE_MISSING",
  "message": "Se requiere un archivo de factura. Usar campo 'invoice' en multipart/form-data"
}

// 500 - Processing Error
{
  "error": "PROCESSING_ERROR",
  "message": "Error interno procesando la factura",
  "timestamp": "2025-08-08T18:45:00.000Z"
}
```

---

## 🧪 Testing con POSTMAN

### 1. Importar Collection

1. Importar `PRISMA_Commercial_OCR_API.postman_collection.json`
2. Importar `PRISMA_OCR_Environment.postman_environment.json`

### 2. Configurar Environment

- Seleccionar environment "PRISMA OCR - Local Development"
- Verificar que `base_url` sea `http://localhost:5002`
- Configurar `api_key` con una de las claves válidas

### 3. Ejecutar Tests

La collection incluye tests automáticos para:

- Health check
- Service info
- Procesamiento de facturas
- ❌ Errores de autenticación
- ❌ Errores de validación

### 4. Test Manual

Para probar el endpoint principal:

```bash
curl -X POST http://localhost:5002/api/commercial/ocr-process \
  -H "X-API-Key: PRISMA_DEMO_2025" \
  -F "invoice=@/path/to/factura.jpg"
```

---

## 📊 Empresas Soportadas

El servicio identifica automáticamente las siguientes empresas:

| Empresa      | Código | CUIT          |
| ------------ | ------ | ------------- |
| Edesur       | ESUR   | -             |
| Claro        | CTI    | 30-59188609-5 |
| AYSA         | AYSA   | 30-67120768-5 |
| Gas Natural  | GNAT   | 30-54625403-0 |
| Telecom      | TCOM   | 30-51301166-4 |
| Personal     | PERS   | 30-64605265-9 |
| Metrogas     | MGAS   | 30-54070195-5 |
| Banco Nación | BBNC   | 30-50000000-2 |
| Arnet        | ARNT   | 30-62926022-5 |
| OSSE         | OSSE   | -             |

---

## 🚀 Instalación y Startup

### Prerrequisitos

```bash
Node.js >= 16
npm >= 8
```

### Instalación

```bash
# Clonar repositorio
git clone <repo>
cd OCRPRISMA

# Instalar dependencias servidor
cd server && npm install

# Instalar dependencias cliente
cd ../client && npm install

# Volver a raíz
cd ..
```

### Ejecutar Servidor

```bash
cd server
npm start
# O para desarrollo:
npm run dev
```

El servidor estará disponible en `http://localhost:5002`

### Verificar Funcionamiento

```bash
curl -H "X-API-Key: PRISMA_DEMO_2025" \
  http://localhost:5002/api/commercial/health
```

---

## 🎯 Casos de Uso Comercial

### Para Empresas Abonadas

1. **Integración ERP**: Automatizar ingreso de facturas al sistema contable
2. **Aplicaciones Móviles**: OCR en tiempo real para apps de gestión
3. **Sistemas de Pago**: Extracción automática de datos para pagos digitales
4. **Auditorías**: Digitalización masiva de documentos

### Beneficios

- **Precisión**: >95% de exactitud en extracción
- **Velocidad**: Procesamiento en <10 segundos
- **Escalabilidad**: API REST estándar
- **Soporte**: 10+ empresas de servicios públicos
- **Formatos**: Imagen y PDF

---

## 📞 Soporte

- **Email**: soporte@prisma.com.ar
- **Documentación**: `/api/commercial/docs`
- **Status Page**: `/api/commercial/health`

---

## 🔄 Roadmap

- [ ] Swagger/OpenAPI documentation
- [ ] Rate limiting por API Key
- [ ] Webhooks para notificaciones
- [ ] Dashboard de métricas
- [ ] Soporte para más empresas
- [ ] OCR por lotes (batch processing)
