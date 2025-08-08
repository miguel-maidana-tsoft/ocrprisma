# 📚 Documentación API - PRISMA OCR

Documentación completa de referencia para la API REST de PRISMA OCR.

## 📋 Índice

- [🌐 Información General](#-información-general)
- [🔐 Autenticación](#-autenticación)
- [📊 Endpoints Disponibles](#-endpoints-disponibles)
- [📝 Modelos de Datos](#-modelos-de-datos)
- [🛠️ Códigos de Error](#️-códigos-de-error)
- [📱 Ejemplos de Integración](#-ejemplos-de-integración)
- [🧪 Testing y Debugging](#-testing-y-debugging)

---

## 🌐 Información General

### Base URL
```
http://localhost:3001/api/commercial
```

### Content-Type Soportados
- `multipart/form-data` - Para uploads de archivos
- `application/json` - Para requests JSON estándar

### Rate Limiting
- **Límite**: 100 requests por 15 minutos por API Key
- **Headers de respuesta**: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

### Tamaño Máximo de Archivo
- **Límite**: 50MB por archivo
- **Formatos soportados**: JPG, PNG, WEBP, TIFF, PDF

---

## 🔐 Autenticación

### API Key Authentication

Todos los endpoints requieren autenticación mediante API Key.

#### Métodos de autenticación:

**1. Header (Recomendado)**
```http
X-API-Key: PRISMA_DEMO_2025
```

**2. Query Parameter**
```http
GET /api/commercial/health?api_key=PRISMA_DEMO_2025
```

#### API Keys de Testing:
- `PRISMA_DEMO_2025` - Clave principal de demostración
- `CLIENTE_TEST_KEY` - Clave para clientes de testing
- `POSTMAN_TEST_KEY` - Clave específica para POSTMAN

### Ejemplo de Request Autenticado
```bash
curl -X GET "http://localhost:3001/api/commercial/health" \
  -H "X-API-Key: PRISMA_DEMO_2025"
```

---

## 📊 Endpoints Disponibles

### 🏥 Health Check
Verificar el estado del servicio.

```http
GET /api/commercial/health
```

**Headers:**
```http
X-API-Key: string (required)
```

**Response 200:**
```json
{
  "status": "OK",
  "message": "Servicio OCR Comercial operativo",
  "timestamp": "2025-01-21T10:30:00.000Z",
  "version": "1.0.0"
}
```

---

### ℹ️ Service Info
Obtener información detallada del servicio.

```http
GET /api/commercial/info
```

**Headers:**
```http
X-API-Key: string (required)
```

**Response 200:**
```json
{
  "service": "PRISMA OCR Commercial API",
  "version": "1.0.0",
  "description": "API REST para procesamiento OCR de facturas de servicios argentinos",
  "features": [
    "OCR de imágenes y PDFs",
    "Detección automática de empresas argentinas",
    "Extracción de datos de facturación",
    "Validación con base de datos"
  ],
  "supported_formats": ["JPG", "PNG", "WEBP", "TIFF", "PDF"],
  "max_file_size": "50MB",
  "companies_supported": 10,
  "api_version": "v1"
}
```

---

### 🧪 Test Upload
Probar la funcionalidad de upload sin procesamiento OCR.

```http
POST /api/commercial/test-upload
```

**Headers:**
```http
X-API-Key: string (required)
Content-Type: multipart/form-data
```

**Body (form-data):**
```http
invoice: file (required) - Archivo de imagen o PDF
```

**Response 200:**
```json
{
  "message": "Archivo recibido correctamente",
  "file_info": {
    "nombre_original": "factura-ejemplo.pdf",
    "nombre_guardado": "commercial-1642765800000-123456789.pdf",
    "tamaño": 245760,
    "tamaño_mb": "0.23",
    "tipo_mime": "application/pdf",
    "extension": ".pdf"
  },
  "_metadata": {
    "timestamp": "2025-01-21T10:30:00.000Z",
    "api_key_usado": "PRISMA_DEMO_2025"
  }
}
```

---

### 🏢 Lista de Empresas
Obtener todas las empresas soportadas por el sistema.

```http
GET /api/commercial/empresas
```

**Headers:**
```http
X-API-Key: string (required)
```

**Response 200:**
```json
{
  "empresas": [
    {
      "id": 1,
      "nombre": "Edesur",
      "codigo": "ESUR",
      "rubro": "ELEC",
      "cuit": null,
      "longitudId": "8",
      "descripcion": "Clave pago electronico",
      "ayuda": "",
      "created_at": "2025-01-21T10:00:00.000Z",
      "updated_at": "2025-01-21T10:00:00.000Z"
    },
    {
      "id": 2,
      "nombre": "Aysa",
      "codigo": "AYSA",
      "rubro": "AGUA",
      "cuit": "30-50000000-1",
      "longitudId": "8",
      "descripcion": "Clave pago agua",
      "ayuda": "",
      "created_at": "2025-01-21T10:00:00.000Z",
      "updated_at": "2025-01-21T10:00:00.000Z"
    }
  ],
  "total": 10,
  "_metadata": {
    "timestamp": "2025-01-21T10:30:00.000Z",
    "api_key_usado": "PRISMA_DEMO_2025"
  }
}
```

---

### 🎯 Procesamiento OCR (Principal)
Procesar archivos de factura y extraer datos estructurados.

```http
POST /api/commercial/ocr-process
```

**Headers:**
```http
X-API-Key: string (required)
Content-Type: multipart/form-data
```

**Body (form-data):**
```http
invoice: file (required) - Archivo de factura (imagen o PDF)
```

**Response 200 (Éxito):**
```json
{
  "success": true,
  "message": "OCR procesado correctamente",
  "id_cliente": "12345678",
  "sigla_empresa": "ESUR",
  "nombre_empresa": "Edesur",
  "monto_pagar": "45,230.85",
  "fecha_vencimiento": "2025-02-15",
  "_metadata": {
    "procesamiento_tiempo_ms": 3500,
    "archivo_procesado": "factura-edesur.pdf",
    "tamaño_archivo_bytes": 245760,
    "api_key_usado": "PRISMA_DEMO_2025",
    "timestamp": "2025-01-21T10:30:00.000Z"
  }
}
```

**Response 200 (Datos parciales):**
```json
{
  "success": true,
  "message": "OCR procesado con datos parciales",
  "id_cliente": null,
  "sigla_empresa": "ESUR",
  "nombre_empresa": "Edesur",
  "monto_pagar": null,
  "fecha_vencimiento": "2025-02-15",
  "warning": "No se pudo extraer código de cliente e importe. Revisar calidad de imagen.",
  "_metadata": {
    "procesamiento_tiempo_ms": 2800,
    "archivo_procesado": "factura-borrosa.jpg",
    "tamaño_archivo_bytes": 180000,
    "api_key_usado": "PRISMA_DEMO_2025",
    "timestamp": "2025-01-21T10:30:00.000Z"
  }
}
```

---

## 📝 Modelos de Datos

### Empresa
```typescript
interface Empresa {
  id: number;
  nombre: string;          // "Edesur"
  codigo: string;          // "ESUR" 
  rubro: string;           // "ELEC", "AGUA", "GAS"
  cuit?: string;           // "30-50000000-1"
  longitudId: string;      // "8" (longitud esperada del ID cliente)
  descripcion: string;     // "Clave pago electronico"
  ayuda: string;           // Texto de ayuda adicional
  created_at: string;      // ISO datetime
  updated_at: string;      // ISO datetime
}
```

### OCR Response
```typescript
interface OCRResponse {
  success: boolean;
  message: string;
  id_cliente?: string;           // Código/ID del cliente
  sigla_empresa?: string;        // Código corto de empresa ("ESUR", "AYSA")
  nombre_empresa?: string;       // Nombre completo ("Edesur", "Aysa")
  monto_pagar?: string;          // Monto formateado ("45,230.85")
  fecha_vencimiento?: string;    // Fecha ISO ("2025-02-15")
  warning?: string;              // Advertencias si datos incompletos
  _metadata: {
    procesamiento_tiempo_ms: number;
    archivo_procesado: string;
    tamaño_archivo_bytes: number;
    api_key_usado: string;
    timestamp: string;           // ISO datetime
  };
}
```

### Error Response
```typescript
interface ErrorResponse {
  error: string;              // Código de error
  message: string;            // Descripción del error
  details?: any;              // Detalles adicionales
  timestamp?: string;         // ISO datetime
}
```

---

## 🛠️ Códigos de Error

### Errores de Autenticación

#### 401 - API_KEY_MISSING
```json
{
  "error": "API_KEY_MISSING",
  "message": "Se requiere API Key. Incluir en header 'X-API-Key' o query parameter 'api_key'"
}
```

#### 403 - API_KEY_INVALID
```json
{
  "error": "API_KEY_INVALID", 
  "message": "API Key inválida"
}
```

### Errores de Rate Limiting

#### 429 - RATE_LIMIT_EXCEEDED
```json
{
  "error": "RATE_LIMIT_EXCEEDED",
  "message": "Demasiadas solicitudes. Reintentar en 15 minutos.",
  "retryAfter": "15 minutes"
}
```

### Errores de Archivo

#### 400 - FILE_MISSING
```json
{
  "error": "FILE_MISSING",
  "message": "No se recibió archivo. Incluir archivo en campo 'invoice'"
}
```

#### 400 - FILE_TYPE_INVALID
```json
{
  "error": "FILE_TYPE_INVALID",
  "message": "Tipo de archivo no soportado: application/msword",
  "details": {
    "supported_types": ["image/jpeg", "image/png", "image/webp", "image/tiff", "application/pdf"]
  }
}
```

#### 413 - FILE_SIZE_EXCEEDED
```json
{
  "error": "FILE_SIZE_EXCEEDED",
  "message": "Archivo excede el tamaño máximo permitido de 50MB",
  "details": {
    "received_size": 52428800,
    "max_size": 52428800
  }
}
```

### Errores de Procesamiento

#### 500 - OCR_PROCESSING_ERROR
```json
{
  "error": "OCR_PROCESSING_ERROR",
  "message": "Error durante el procesamiento OCR",
  "details": {
    "stage": "text_recognition",
    "technical_error": "Tesseract initialization failed"
  }
}
```

#### 500 - PDF_CONVERSION_ERROR
```json
{
  "error": "PDF_CONVERSION_ERROR",
  "message": "No se pudo convertir PDF a imagen",
  "details": {
    "tool": "pdftoppm",
    "technical_error": "Poppler not found in system PATH"
  }
}
```

### Errores del Sistema

#### 500 - INTERNAL_SERVER_ERROR
```json
{
  "error": "INTERNAL_SERVER_ERROR",
  "message": "Error interno del servidor",
  "timestamp": "2025-01-21T10:30:00.000Z"
}
```

#### 503 - SERVICE_UNAVAILABLE
```json
{
  "error": "SERVICE_UNAVAILABLE", 
  "message": "Servicio temporalmente no disponible",
  "details": {
    "reason": "OCR service initialization in progress"
  }
}
```

---

## 📱 Ejemplos de Integración

### JavaScript (Fetch API)

```javascript
// Función para procesar factura
async function procesarFactura(archivo, apiKey = 'PRISMA_DEMO_2025') {
  const formData = new FormData();
  formData.append('invoice', archivo);
  
  try {
    const response = await fetch('http://localhost:3001/api/commercial/ocr-process', {
      method: 'POST',
      headers: {
        'X-API-Key': apiKey
      },
      body: formData
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Error ${response.status}: ${error.message}`);
    }
    
    const resultado = await response.json();
    return resultado;
    
  } catch (error) {
    console.error('Error procesando factura:', error);
    throw error;
  }
}

// Ejemplo de uso
document.getElementById('fileInput').addEventListener('change', async (event) => {
  const archivo = event.target.files[0];
  if (!archivo) return;
  
  try {
    const resultado = await procesarFactura(archivo);
    console.log('Datos extraídos:', resultado);
    
    // Mostrar resultados
    document.getElementById('empresa').textContent = resultado.nombre_empresa || 'No detectada';
    document.getElementById('monto').textContent = resultado.monto_pagar || 'No encontrado';
    document.getElementById('vencimiento').textContent = resultado.fecha_vencimiento || 'No encontrada';
    
  } catch (error) {
    document.getElementById('error').textContent = error.message;
  }
});
```

### Python (requests)

```python
import requests
import json

class PRISMAOCRClient:
    def __init__(self, base_url="http://localhost:3001/api/commercial", api_key="PRISMA_DEMO_2025"):
        self.base_url = base_url
        self.api_key = api_key
        self.headers = {"X-API-Key": api_key}
    
    def health_check(self):
        """Verificar estado del servicio"""
        response = requests.get(f"{self.base_url}/health", headers=self.headers)
        return response.json()
    
    def get_empresas(self):
        """Obtener lista de empresas soportadas"""
        response = requests.get(f"{self.base_url}/empresas", headers=self.headers)
        return response.json()
    
    def procesar_factura(self, archivo_path):
        """Procesar archivo de factura"""
        with open(archivo_path, 'rb') as archivo:
            files = {'invoice': archivo}
            response = requests.post(
                f"{self.base_url}/ocr-process", 
                headers=self.headers,
                files=files
            )
        
        if response.status_code != 200:
            raise Exception(f"Error {response.status_code}: {response.text}")
        
        return response.json()

# Ejemplo de uso
if __name__ == "__main__":
    client = PRISMAOCRClient()
    
    # Verificar servicio
    print("Estado del servicio:", client.health_check())
    
    # Listar empresas
    empresas = client.get_empresas()
    print(f"Empresas soportadas: {empresas['total']}")
    
    # Procesar factura
    try:
        resultado = client.procesar_factura("factura-ejemplo.pdf")
        print("Procesamiento exitoso:")
        print(f"- Empresa: {resultado.get('nombre_empresa', 'No detectada')}")
        print(f"- Código: {resultado.get('id_cliente', 'No encontrado')}")
        print(f"- Monto: ${resultado.get('monto_pagar', 'No encontrado')}")
        print(f"- Vencimiento: {resultado.get('fecha_vencimiento', 'No encontrada')}")
        
    except Exception as e:
        print(f"Error: {e}")
```

### cURL Commands

```bash
# Health Check
curl -X GET "http://localhost:3001/api/commercial/health" \
  -H "X-API-Key: PRISMA_DEMO_2025"

# Información del servicio
curl -X GET "http://localhost:3001/api/commercial/info" \
  -H "X-API-Key: PRISMA_DEMO_2025"

# Lista de empresas
curl -X GET "http://localhost:3001/api/commercial/empresas" \
  -H "X-API-Key: PRISMA_DEMO_2025"

# Test de upload
curl -X POST "http://localhost:3001/api/commercial/test-upload" \
  -H "X-API-Key: PRISMA_DEMO_2025" \
  -F "invoice=@factura-ejemplo.pdf"

# Procesamiento OCR
curl -X POST "http://localhost:3001/api/commercial/ocr-process" \
  -H "X-API-Key: PRISMA_DEMO_2025" \
  -F "invoice=@factura-edesur.pdf"
```

### PHP

```php
<?php
class PRISMAOCRClient {
    private $baseUrl;
    private $apiKey;
    
    public function __construct($baseUrl = "http://localhost:3001/api/commercial", $apiKey = "PRISMA_DEMO_2025") {
        $this->baseUrl = $baseUrl;
        $this->apiKey = $apiKey;
    }
    
    private function makeRequest($endpoint, $method = 'GET', $data = null) {
        $ch = curl_init();
        
        curl_setopt($ch, CURLOPT_URL, $this->baseUrl . $endpoint);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'X-API-Key: ' . $this->apiKey
        ]);
        
        if ($method === 'POST' && $data) {
            curl_setopt($ch, CURLOPT_POST, true);
            curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
        }
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        
        if ($httpCode !== 200) {
            throw new Exception("Error HTTP $httpCode: $response");
        }
        
        return json_decode($response, true);
    }
    
    public function healthCheck() {
        return $this->makeRequest('/health');
    }
    
    public function getEmpresas() {
        return $this->makeRequest('/empresas');
    }
    
    public function procesarFactura($archivoPath) {
        if (!file_exists($archivoPath)) {
            throw new Exception("Archivo no encontrado: $archivoPath");
        }
        
        $postData = [
            'invoice' => new CURLFile($archivoPath)
        ];
        
        return $this->makeRequest('/ocr-process', 'POST', $postData);
    }
}

// Ejemplo de uso
try {
    $client = new PRISMAOCRClient();
    
    // Verificar servicio
    $health = $client->healthCheck();
    echo "Servicio: " . $health['status'] . "\n";
    
    // Procesar factura
    $resultado = $client->procesarFactura('factura-ejemplo.pdf');
    
    echo "Empresa: " . ($resultado['nombre_empresa'] ?? 'No detectada') . "\n";
    echo "Código: " . ($resultado['id_cliente'] ?? 'No encontrado') . "\n";
    echo "Monto: $" . ($resultado['monto_pagar'] ?? 'No encontrado') . "\n";
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
?>
```

---

## 🧪 Testing y Debugging

### Swagger UI
La forma más fácil de probar la API es usando Swagger UI:

```
http://localhost:3001/api/commercial/docs
```

### Testing Flow Recomendado

1. **Verificar servicio**: `GET /health`
2. **Obtener info**: `GET /info` 
3. **Listar empresas**: `GET /empresas`
4. **Test de upload**: `POST /test-upload`
5. **Procesamiento real**: `POST /ocr-process`

### Archivos de Testing
Usar archivos en la carpeta `client/test-images/`:
- `edesurImagen.jpeg` - Imagen EDESUR de buena calidad
- `edesur.pdf` - PDF EDESUR con múltiples datos
- `factura-ejemplo.html` - Mock HTML para testing

### Debug Headers
Incluir en requests para debugging detallado:
```http
X-Debug: true
X-Request-ID: test-123
```

### Logging
El servidor registra:
- ✅ Requests exitosos
- ❌ Errores y excepciones  
- 🔄 Progreso de OCR
- 📊 Métricas de performance
- 🧹 Cleanup de archivos

### Troubleshooting Común

**Error: "OCR_PROCESSING_ERROR"**
- Verificar que Tesseract esté instalado
- Comprobar permisos en directorio uploads/
- Validar formato de archivo

**Error: "PDF_CONVERSION_ERROR"**  
- Instalar Poppler Utils
- Verificar PATH del sistema
- Comprobar que pdftoppm sea ejecutable

**Error: "RATE_LIMIT_EXCEEDED"**
- Esperar 15 minutos
- Usar diferentes API Keys
- Implementar retry con backoff

**Error: "FILE_SIZE_EXCEEDED"**
- Reducir tamaño de archivo
- Comprimir imagen antes de enviar
- Usar formato más eficiente (PNG → JPG)

---

Esta documentación cubre todos los aspectos necesarios para integrar y usar la API de PRISMA OCR de manera efectiva. Para soporte adicional, consultar los logs del servidor o usar Swagger UI para testing interactivo.
