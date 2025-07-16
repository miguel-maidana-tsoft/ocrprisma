const OCRService = require('./services/ocrService');
const path = require('path');

async function probarFacturaReal() {
    console.log('🔍 PRUEBA CON FACTURA REAL DE EDESUR');
    console.log('=====================================\n');

    const ocrService = new OCRService();
    
    // Ruta de la imagen
    const imagePath = path.join(__dirname, '..', 'client', 'test-images', 'edesurImagen.jpeg');
    console.log('📁 Procesando archivo:', imagePath);
    console.log('📷 Tipo: Imagen JPEG de EDESUR');
    console.log('\n⏳ Iniciando procesamiento OCR...\n');

    try {
        // 1. Procesar la imagen con OCR
        console.log('🔄 Paso 1: Extrayendo texto con Tesseract.js...');
        const textoExtraido = await ocrService.processImage(imagePath);
        
        console.log('📄 TEXTO EXTRAÍDO:');
        console.log('='.repeat(50));
        console.log(textoExtraido.substring(0, 500) + (textoExtraido.length > 500 ? '...' : ''));
        console.log('='.repeat(50));
        console.log(`📊 Longitud del texto: ${textoExtraido.length} caracteres\n`);

        // 2. Extraer datos con IA
        console.log('🤖 Paso 2: Extrayendo datos con IA...');
        const datosExtraidos = ocrService.extractInvoiceData(textoExtraido);

        console.log('\n📋 RESULTADOS DE EXTRACCIÓN:');
        console.log('='.repeat(35));
        console.log(`🏢 Empresa: ${datosExtraidos.empresa || '❌ No detectado'}`);
        console.log(`🔢 Código de Pago: ${datosExtraidos.codigo_pago || '❌ No detectado'}`);
        console.log(`💰 Monto: $${datosExtraidos.monto || '❌ No detectado'}`);
        console.log(`📅 Vencimiento: ${datosExtraidos.vencimiento || '❌ No detectado'}`);
        console.log(`📈 Confianza: ${datosExtraidos.confidence}%`);

        // 3. Validar completitud
        console.log('\n✅ ANÁLISIS DE RESULTADOS:');
        console.log('='.repeat(25));
        
        const campos = ['empresa', 'codigo_pago', 'monto', 'vencimiento'];
        const completados = campos.filter(campo => 
            datosExtraidos[campo] && datosExtraidos[campo].trim() !== ''
        );

        console.log(`📊 Campos detectados: ${completados.length}/${campos.length}`);
        console.log(`🎯 Precisión: ${Math.round((completados.length/campos.length) * 100)}%`);

        // Detalles por campo
        campos.forEach(campo => {
            const valor = datosExtraidos[campo];
            const detectado = valor && valor.trim() !== '';
            console.log(`   ${campo}: ${detectado ? '✅' : '❌'} ${valor || 'No detectado'}`);
        });

        // 4. Evaluación final
        console.log('\n🏆 EVALUACIÓN FINAL:');
        console.log('='.repeat(20));
        
        if (completados.length >= 3) {
            console.log('🎉 ¡EXCELENTE! Factura procesada correctamente');
            console.log('✅ Datos suficientes para proceder al pago');
        } else if (completados.length >= 2) {
            console.log('⚠️  BUENO: Mayoría de datos detectados');
            console.log('🔧 Podría necesitar ajustes menores');
        } else {
            console.log('❌ NECESITA MEJORAS: Pocos datos detectados');
            console.log('🔧 Requiere optimización de patrones');
        }

        // 5. Recomendaciones
        console.log('\n💡 RECOMENDACIONES:');
        console.log('='.repeat(18));
        
        if (!datosExtraidos.empresa) {
            console.log('• Mejorar detección de empresa EDESUR');
        }
        if (!datosExtraidos.codigo_pago) {
            console.log('• Optimizar patrones para código de cliente');
        }
        if (!datosExtraidos.monto) {
            console.log('• Ajustar detección de montos');
        }
        if (!datosExtraidos.vencimiento) {
            console.log('• Mejorar extracción de fechas');
        }

        console.log('\n' + '='.repeat(50));
        console.log('🚀 PRUEBA COMPLETADA - El sistema está funcionando!');
        console.log('='.repeat(50));

        return {
            textoExtraido,
            datosExtraidos,
            precision: Math.round((completados.length/campos.length) * 100)
        };

    } catch (error) {
        console.error('❌ ERROR en el procesamiento:', error.message);
        console.log('\n🔧 POSIBLES SOLUCIONES:');
        console.log('• Verificar que la imagen sea legible');
        console.log('• Asegurar buena iluminación y contraste');
        console.log('• Probar con imagen de mayor resolución');
        
        throw error;
    }
}

// Ejecutar la prueba
if (require.main === module) {
    probarFacturaReal()
        .then(resultado => {
            console.log(`\n✨ Precisión final: ${resultado.precision}%`);
        })
        .catch(error => {
            console.error('💥 Error en la prueba:', error.message);
        });
}

module.exports = { probarFacturaReal };
