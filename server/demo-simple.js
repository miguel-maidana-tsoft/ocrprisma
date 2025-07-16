console.log('🧪 DEMO DEL SISTEMA OCR PRISMA');
console.log('===============================\n');

// Texto de una factura real de AYSA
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

console.log('📄 FACTURA DE EJEMPLO:');
console.log('='.repeat(40));
console.log(facturaTexto);
console.log('='.repeat(40) + '\n');

// Cargar el servicio OCR
const OCRService = require('./services/ocrService');
const ocrService = new OCRService();

console.log('🤖 PROCESANDO CON IA...\n');

// Procesar la factura
const resultados = ocrService.extractInvoiceData(facturaTexto);

console.log('📊 RESULTADOS DE EXTRACCIÓN:');
console.log('='.repeat(30));
console.log(`🏢 Empresa: ${resultados.empresa || 'No detectado'}`);
console.log(`🔢 Código: ${resultados.codigo_pago || 'No detectado'}`);
console.log(`💰 Monto: $${resultados.monto || 'No detectado'}`);
console.log(`📅 Vencimiento: ${resultados.vencimiento || 'No detectado'}`);
console.log(`📈 Confianza: ${resultados.confidence}%`);

console.log('\n' + '='.repeat(40));

// Validar completitud
const campos = ['empresa', 'codigo_pago', 'monto', 'vencimiento'];
const completados = campos.filter(campo => resultados[campo] && resultados[campo].trim() !== '');

console.log(`\n✅ VALIDACIÓN:`);
console.log(`📋 Campos completados: ${completados.length}/${campos.length}`);
console.log(`🎯 Precisión: ${Math.round((completados.length/campos.length) * 100)}%`);

if (completados.length === campos.length) {
    console.log(`🎉 ¡FACTURA PROCESADA EXITOSAMENTE!`);
    console.log(`📝 Datos listos para el pago`);
} else {
    console.log(`⚠️  Faltan campos por completar`);
    const faltantes = campos.filter(campo => !resultados[campo] || resultados[campo].trim() === '');
    console.log(`❌ Campos faltantes: ${faltantes.join(', ')}`);
}

console.log('\n' + '='.repeat(40));
console.log('🚀 Para probar con tu factura real:');
console.log('1. Adjunta tu factura en el chat');
console.log('2. O guárdala en: client/test-images/');
console.log('3. El sistema la procesará automáticamente');
console.log('='.repeat(40));
