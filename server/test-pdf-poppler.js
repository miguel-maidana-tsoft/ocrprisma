const path = require('path');
const fs = require('fs');
const pdfPoppler = require('pdf-poppler');
const OCRService = require('./services/ocrService');

async function probarPDFConPoppler() {
    console.log('🔍 PRUEBA PDF CON PDF-POPPLER');
    console.log('===============================\n');

    const pdfPath = path.join(__dirname, '..', 'client', 'test-images', 'edesur.pdf');
    
    console.log('📁 Archivo PDF:', pdfPath);
    
    if (!fs.existsSync(pdfPath)) {
        console.log('❌ El archivo PDF no existe');
        return;
    }

    console.log('📊 Tamaño:', Math.round(fs.statSync(pdfPath).size / 1024), 'KB');

    try {
        // Configuración para la conversión
        const options = {
            format: 'png',
            out_dir: path.dirname(pdfPath),
            out_prefix: 'edesur_page',
            page: 1  // Solo la primera página
        };

        console.log('\n🔄 Convirtiendo PDF a imagen...');
        console.log('Configuración:', options);

        // Convertir PDF a imagen
        const results = await pdfPoppler.convert(pdfPath, options);
        console.log('✅ Conversión exitosa:', results);

        // Buscar la imagen generada
        const imagePath = path.join(options.out_dir, `${options.out_prefix}-${options.page}.${options.format}`);
        console.log('🖼️ Imagen generada:', imagePath);

        if (!fs.existsSync(imagePath)) {
            console.log('❌ No se encontró la imagen generada');
            return;
        }

        // Procesar con OCR
        console.log('\n🔍 Procesando imagen con OCR...');
        const ocrService = new OCRService();
        
        // Usar el método de imagen normal (no PDF)
        const Tesseract = require('tesseract.js');
        
        const { data: { text } } = await Tesseract.recognize(
            imagePath,
            'spa+eng',
            {
                logger: m => {
                    if (m.progress && Math.round(m.progress * 100) % 25 === 0) {
                        console.log(`📈 OCR Progreso: ${Math.round(m.progress * 100)}%`);
                    }
                }
            }
        );

        console.log('\n📄 TEXTO EXTRAÍDO DEL PDF (VÍA IMAGEN):');
        console.log('='.repeat(48));
        console.log(text.substring(0, 600));
        console.log('='.repeat(48));

        // Extraer datos
        const datosExtraidos = ocrService.extractInvoiceData(text);
        
        console.log('\n📋 RESULTADOS PDF → IMAGEN → OCR:');
        console.log('='.repeat(35));
        console.log(`🏢 Empresa: ${datosExtraidos.empresa || '❌ No detectado'}`);
        console.log(`🔢 Código de Pago: ${datosExtraidos.codigo_pago || '❌ No detectado'}`);
        console.log(`💰 Monto: $${datosExtraidos.monto || '❌ No detectado'}`);
        console.log(`📅 Vencimiento: ${datosExtraidos.vencimiento || '❌ No detectado'}`);
        console.log(`📈 Confianza: ${datosExtraidos.confidence}%`);

        // Comparar con resultados JPEG
        const datosJPEG = {
            empresa: 'EDESUR',
            codigo_pago: '01739785',
            monto: '1.655.10',
            vencimiento: '2025-07-08'
        };

        console.log('\n🔍 COMPARACIÓN FINAL:');
        console.log('='.repeat(22));
        console.log('JPEG → PDF (vía imagen)');
        console.log('━'.repeat(22));
        
        let coincidencias = 0;
        Object.keys(datosJPEG).forEach(campo => {
            const valorJPEG = datosJPEG[campo];
            const valorPDF = datosExtraidos[campo];
            const coincide = valorJPEG === valorPDF;
            if (coincide) coincidencias++;
            
            console.log(`${campo.padEnd(15)}: ${valorJPEG} → ${valorPDF} ${coincide ? '✅' : '❌'}`);
        });

        const precision = Math.round((coincidencias / 4) * 100);
        
        console.log('\n🏆 EVALUACIÓN FINAL:');
        console.log('='.repeat(21));
        console.log(`📊 Coincidencias: ${coincidencias}/4 campos`);
        console.log(`🎯 Precisión PDF: ${precision}%`);
        console.log(`📸 Precisión JPEG: 100%`);
        
        if (precision === 100) {
            console.log('🎉 ¡PERFECTO! PDF = JPEG');
        } else if (precision >= 75) {
            console.log('✅ PDF funciona bien');
        } else {
            console.log('⚠️ PDF necesita mejoras');
        }

        // Limpiar archivo temporal
        console.log('\n🧹 Limpiando archivos temporales...');
        try {
            fs.unlinkSync(imagePath);
            console.log('✅ Imagen temporal eliminada');
        } catch (e) {
            console.log('⚠️ No se pudo eliminar imagen temporal');
        }

        console.log('\n' + '='.repeat(50));
        console.log('🚀 PRUEBA PDF COMPLETADA CON ÉXITO!');
        console.log('='.repeat(50));

        return { text, datosExtraidos, precision, coincidencias };

    } catch (error) {
        console.error('❌ Error en conversión PDF:', error.message);
        
        console.log('\n🔧 DIAGNÓSTICO:');
        console.log('='.repeat(15));
        
        if (error.message.includes('poppler')) {
            console.log('📦 Problema con pdf-poppler');
            console.log('• Verificar que Poppler esté instalado en el sistema');
            console.log('• En Windows, descargar Poppler binarios');
        }
        
        if (error.message.includes('spawn')) {
            console.log('⚙️ Problema de ejecución');
            console.log('• Poppler no está en el PATH del sistema');
            console.log('• Falta configuración de variables de entorno');
        }

        console.log('\n💡 SOLUCIONES:');
        console.log('• Instalar Poppler Utils para Windows');
        console.log('• Agregar Poppler al PATH del sistema');
        console.log('• Usar servicio online para convertir PDF');
        
        return null;
    }
}

// Ejecutar
if (require.main === module) {
    probarPDFConPoppler()
        .then(resultado => {
            if (resultado) {
                console.log(`\n✨ Resultado: ${resultado.precision}% de precisión (${resultado.coincidencias}/4 campos)`);
            } else {
                console.log('\n💔 Conversión PDF falló');
            }
        })
        .catch(error => {
            console.error('💥 Error crítico:', error.message);
        });
}

module.exports = { probarPDFConPoppler };
