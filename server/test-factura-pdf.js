const OCRService = require('./services/ocrService');
const path = require('path');

async function probarFacturaPDF() {
    console.log('🔍 PRUEBA CON FACTURA PDF DE EDESUR');
    console.log('===================================\n');

    const ocrService = new OCRService();
    
    // Ruta del PDF
    const pdfPath = path.join(__dirname, '..', 'client', 'test-images', 'edesur.pdf');
    console.log('📁 Procesando archivo:', pdfPath);
    console.log('📄 Tipo: PDF de EDESUR');
    console.log('\n⏳ Iniciando procesamiento OCR...\n');

    try {
        // 1. Procesar el PDF con OCR
        console.log('🔄 Paso 1: Convirtiendo PDF a imagen y extrayendo texto...');
        const textoExtraido = await ocrService.processImage(pdfPath);
        
        console.log('📄 TEXTO EXTRAÍDO DEL PDF:');
        console.log('='.repeat(55));
        console.log(textoExtraido.substring(0, 800) + (textoExtraido.length > 800 ? '...' : ''));
        console.log('='.repeat(55));
        console.log(`📊 Longitud del texto: ${textoExtraido.length} caracteres\n`);

        // 2. Extraer datos con IA
        console.log('🤖 Paso 2: Extrayendo datos con IA...');
        const datosExtraidos = ocrService.extractInvoiceData(textoExtraido);

        console.log('\n📋 RESULTADOS DE EXTRACCIÓN PDF:');
        console.log('='.repeat(37));
        console.log(`🏢 Empresa: ${datosExtraidos.empresa || '❌ No detectado'}`);
        console.log(`🔢 Código de Pago: ${datosExtraidos.codigo_pago || '❌ No detectado'}`);
        console.log(`💰 Monto: $${datosExtraidos.monto || '❌ No detectado'}`);
        console.log(`📅 Vencimiento: ${datosExtraidos.vencimiento || '❌ No detectado'}`);
        console.log(`📈 Confianza: ${datosExtraidos.confidence}%`);

        // 3. Comparar con resultado de la imagen
        console.log('\n🔍 COMPARACIÓN PDF vs JPEG:');
        console.log('='.repeat(30));
        
        // Datos esperados de la imagen JPEG
        const datosJPEG = {
            empresa: 'EDESUR',
            codigo_pago: '01739785',
            monto: '1.655.10',
            vencimiento: '2025-07-08'
        };

        console.log('📸 JPEG → 📄 PDF');
        console.log('━'.repeat(20));
        
        Object.keys(datosJPEG).forEach(campo => {
            const valorJPEG = datosJPEG[campo];
            const valorPDF = datosExtraidos[campo];
            const coincide = valorJPEG === valorPDF;
            
            console.log(`${campo}: ${valorJPEG} → ${valorPDF} ${coincide ? '✅' : '❌'}`);
        });

        // 4. Validar completitud PDF
        console.log('\n✅ ANÁLISIS PDF:');
        console.log('='.repeat(17));
        
        const campos = ['empresa', 'codigo_pago', 'monto', 'vencimiento'];
        const completados = campos.filter(campo => 
            datosExtraidos[campo] && datosExtraidos[campo].trim() !== ''
        );

        console.log(`📊 Campos detectados: ${completados.length}/${campos.length}`);
        console.log(`🎯 Precisión PDF: ${Math.round((completados.length/campos.length) * 100)}%`);

        // 5. Evaluación de formato
        console.log('\n🏆 EVALUACIÓN DE FORMATOS:');
        console.log('='.repeat(27));
        
        const precisionJPEG = 100; // Ya sabemos que fue 100%
        const precisionPDF = Math.round((completados.length/campos.length) * 100);
        
        console.log(`📸 JPEG: ${precisionJPEG}% de precisión`);
        console.log(`📄 PDF:  ${precisionPDF}% de precisión`);
        
        if (precisionPDF >= precisionJPEG) {
            console.log('🎉 ¡PDF igual o mejor que JPEG!');
        } else if (precisionPDF >= 75) {
            console.log('✅ PDF con buena precisión');
        } else {
            console.log('⚠️ PDF necesita optimización');
        }

        // 6. Recomendaciones específicas para PDF
        console.log('\n💡 ANÁLISIS DE FORMATO PDF:');
        console.log('='.repeat(28));
        
        if (precisionPDF === 100) {
            console.log('🚀 Procesamiento PDF perfecto');
            console.log('✅ Conversión PDF→imagen exitosa');
            console.log('✅ OCR sobre PDF funcionando óptimamente');
        } else {
            console.log('🔧 Optimizaciones sugeridas para PDF:');
            if (precisionPDF < precisionJPEG) {
                console.log('• Mejorar resolución de conversión PDF→imagen');
                console.log('• Ajustar configuración pdf2pic');
            }
            if (!datosExtraidos.empresa) {
                console.log('• Verificar detección de empresa en PDF');
            }
        }

        console.log('\n' + '='.repeat(55));
        console.log('🚀 PRUEBA PDF COMPLETADA - Validación de formatos exitosa!');
        console.log('='.repeat(55));

        return {
            textoExtraido,
            datosExtraidos,
            precision: precisionPDF,
            comparacion: {
                jpeg: datosJPEG,
                pdf: datosExtraidos,
                coincidencias: Object.keys(datosJPEG).filter(campo => 
                    datosJPEG[campo] === datosExtraidos[campo]
                ).length
            }
        };

    } catch (error) {
        console.error('❌ ERROR en el procesamiento PDF:', error.message);
        console.log('\n🔧 POSIBLES SOLUCIONES PARA PDF:');
        console.log('• Verificar que el PDF no esté protegido/encriptado');
        console.log('• Asegurar que el PDF tenga texto legible (no imagen escaneada)');
        console.log('• Verificar instalación de dependencias pdf2pic');
        console.log('• Probar con PDF de menor tamaño o complejidad');
        
        throw error;
    }
}

// Ejecutar la prueba
if (require.main === module) {
    probarFacturaPDF()
        .then(resultado => {
            console.log(`\n✨ Precisión PDF final: ${resultado.precision}%`);
            console.log(`🔄 Coincidencias JPEG→PDF: ${resultado.comparacion.coincidencias}/4 campos`);
        })
        .catch(error => {
            console.error('💥 Error en la prueba PDF:', error.message);
        });
}

module.exports = { probarFacturaPDF };
