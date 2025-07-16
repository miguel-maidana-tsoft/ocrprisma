const OCRService = require('./services/ocrService');
const path = require('path');
const fs = require('fs');

async function probarPDFAlternativo() {
    console.log('🔍 PRUEBA ALTERNATIVA PDF DE EDESUR');
    console.log('=====================================\n');

    // Verificar que el archivo existe
    const pdfPath = path.join(__dirname, '..', 'client', 'test-images', 'edesur.pdf');
    
    console.log('📁 Verificando archivo PDF...');
    console.log('Ruta:', pdfPath);
    
    if (!fs.existsSync(pdfPath)) {
        console.log('❌ El archivo PDF no existe en la ruta especificada');
        return;
    }

    const stats = fs.statSync(pdfPath);
    console.log(`📊 Tamaño del PDF: ${Math.round(stats.size / 1024)} KB`);
    
    // Intentar método directo con Tesseract
    console.log('\n🔄 Intentando OCR directo en PDF...');
    
    const Tesseract = require('tesseract.js');
    
    try {
        console.log('⏳ Procesando PDF directamente con Tesseract...');
        
        const { data: { text } } = await Tesseract.recognize(
            pdfPath,
            'spa+eng',
            {
                logger: m => {
                    if (m.progress && Math.round(m.progress * 100) % 20 === 0) {
                        console.log(`📈 Progreso: ${Math.round(m.progress * 100)}%`);
                    }
                }
            }
        );

        console.log('\n📄 TEXTO EXTRAÍDO DEL PDF (DIRECTO):');
        console.log('='.repeat(45));
        console.log(text.substring(0, 800));
        console.log('='.repeat(45));
        
        // Usar el servicio OCR solo para extraer datos
        const ocrService = new OCRService();
        const datosExtraidos = ocrService.extractInvoiceData(text);
        
        console.log('\n📋 RESULTADOS PDF (MÉTODO DIRECTO):');
        console.log('='.repeat(38));
        console.log(`🏢 Empresa: ${datosExtraidos.empresa || '❌ No detectado'}`);
        console.log(`🔢 Código de Pago: ${datosExtraidos.codigo_pago || '❌ No detectado'}`);
        console.log(`💰 Monto: $${datosExtraidos.monto || '❌ No detectado'}`);
        console.log(`📅 Vencimiento: ${datosExtraidos.vencimiento || '❌ No detectado'}`);
        console.log(`📈 Confianza: ${datosExtraidos.confidence}%`);

        // Comparar con JPEG
        const datosJPEG = {
            empresa: 'EDESUR',
            codigo_pago: '01739785',
            monto: '1.655.10',
            vencimiento: '2025-07-08'
        };

        console.log('\n🔍 COMPARACIÓN PDF vs JPEG:');
        console.log('='.repeat(30));
        
        let coincidencias = 0;
        Object.keys(datosJPEG).forEach(campo => {
            const valorJPEG = datosJPEG[campo];
            const valorPDF = datosExtraidos[campo];
            const coincide = valorJPEG === valorPDF;
            if (coincide) coincidencias++;
            
            console.log(`${campo}: ${valorJPEG} → ${valorPDF} ${coincide ? '✅' : '❌'}`);
        });

        const precision = Math.round((coincidencias / 4) * 100);
        
        console.log('\n🏆 RESULTADO FINAL:');
        console.log('='.repeat(20));
        console.log(`📊 Coincidencias: ${coincidencias}/4 campos`);
        console.log(`🎯 Precisión PDF: ${precision}%`);
        
        if (precision >= 75) {
            console.log('🎉 ¡PDF procesado exitosamente!');
        } else {
            console.log('⚠️ PDF necesita optimización');
        }

        console.log('\n' + '='.repeat(50));
        console.log('🚀 PRUEBA PDF COMPLETADA');
        console.log('='.repeat(50));

        return { text, datosExtraidos, precision };

    } catch (error) {
        console.error('❌ Error en OCR directo:', error.message);
        
        console.log('\n💡 DIAGNÓSTICO:');
        console.log('='.repeat(15));
        
        if (error.message.includes('PDF')) {
            console.log('📄 Problema específico con PDF');
            console.log('• El PDF podría estar protegido');
            console.log('• Tesseract puede no soportar este formato PDF');
        }
        
        if (error.message.includes('reading')) {
            console.log('📖 Problema de lectura de archivo');
            console.log('• Verificar permisos del archivo');
            console.log('• El PDF podría estar corrupto');
        }

        console.log('\n🔧 SOLUCIONES ALTERNATIVAS:');
        console.log('• Convertir PDF a imagen manualmente');
        console.log('• Usar herramienta externa para extraer páginas');
        console.log('• Verificar si es PDF nativo o escaneado');
        
        return null;
    }
}

// Ejecutar
if (require.main === module) {
    probarPDFAlternativo()
        .then(resultado => {
            if (resultado) {
                console.log(`\n✨ Éxito: ${resultado.precision}% de precisión`);
            } else {
                console.log('\n💔 No se pudo procesar el PDF');
            }
        })
        .catch(error => {
            console.error('💥 Error:', error.message);
        });
}

module.exports = { probarPDFAlternativo };
