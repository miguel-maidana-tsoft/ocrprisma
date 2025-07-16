const http = require('http');
const fs = require('fs');
const FormData = require('form-data');

// Crear un archivo de texto simulando una factura
const facturaTexto = `
AYSA
Agua y Saneamientos Argentinos S.A.
CUIT: 30-99006556-0

FACTURA DE SERVICIOS
Período: 06/2025

Cliente: 839201837201
Dirección: Av. Corrientes 1234, CABA

Detalle del Consumo:
- Agua Potable: $3,245.67
- Desagües Cloacales: $1,875.42
- Otros servicios: $500.24

TOTAL A PAGAR: $5,621.33
Vencimiento: 15/08/2025

Código de Barras: 839201837201
`;

console.log('🧪 PRUEBA COMPLETA DEL SISTEMA OCR PRISMA');
console.log('=====================================\n');

console.log('📄 Simulando factura de AYSA:');
console.log(facturaTexto);
console.log('\n' + '='.repeat(50) + '\n');

// Simular extracción directa
const OCRService = require('./services/ocrService');
const ocrService = new OCRService();

const datosExtraidos = ocrService.extractInvoiceData(facturaTexto);

console.log('🤖 RESULTADOS DE LA EXTRACCIÓN:');
console.log('='.repeat(30));
console.log(`🏢 Empresa: ${datosExtraidos.empresa || 'No detectado'}`);
console.log(`🔢 Código: ${datosExtraidos.codigo_pago || 'No detectado'}`);
console.log(`💰 Monto: $${datosExtraidos.monto || 'No detectado'}`);
console.log(`📅 Vencimiento: ${datosExtraidos.vencimiento || 'No detectado'}`);
console.log(`📊 Confianza: ${datosExtraidos.confidence}%`);
console.log('\n' + '='.repeat(50) + '\n');

// Simular validación
console.log('✅ VALIDACIÓN DE DATOS:');
console.log('='.repeat(20));

const camposRequeridos = ['empresa', 'codigo_pago', 'monto', 'vencimiento'];
let camposCompletos = 0;

camposRequeridos.forEach(campo => {
  const valor = datosExtraidos[campo];
  const completo = valor && valor.trim() !== '';
  console.log(`${campo}: ${completo ? '✅' : '❌'} ${valor || 'Faltante'}`);
  if (completo) camposCompletos++;
});

console.log(`\n📈 Campos completados: ${camposCompletos}/${camposRequeridos.length}`);
console.log(`🎯 Precisión: ${Math.round((camposCompletos/camposRequeridos.length) * 100)}%`);

console.log('\n' + '='.repeat(50) + '\n');
console.log('🚀 ESTADO DEL SERVIDOR:');

// Probar conexión al servidor
const options = {
  hostname: 'localhost',
  port: 5001,
  path: '/api/health',
  method: 'GET'
};

const req = http.request(options, (res) => {
  console.log(`✅ Backend funcionando en puerto 5001`);
  console.log(`📊 Estado HTTP: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    const response = JSON.parse(data);
    console.log(`⏱️ Uptime: ${Math.round(response.uptime)} segundos`);
    console.log(`🕒 Timestamp: ${response.timestamp}`);
  });
});

req.on('error', (error) => {
  console.error('❌ Error conectando al servidor:', error.message);
});

req.end();
