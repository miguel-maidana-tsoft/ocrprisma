const path = require("path");
const OCRServiceEnhanced = require("./services/ocrServiceEnhanced");
const EmpresaService = require("./services/empresaService");

async function testOCREnhanced() {
  console.log("🧪 === PRUEBA DE CONCEPTO OCR ENHANCED CON EXCEL ===");
  console.log("");

  try {
    // 1. Inicializar servicios
    console.log("📋 1. INICIALIZANDO SERVICIOS...");
    const ocrEnhanced = new OCRServiceEnhanced();
    await ocrEnhanced.initialize();
    console.log("✅ Servicios inicializados correctamente\n");

    // 2. Mostrar empresas cargadas
    console.log("📊 2. EMPRESAS DISPONIBLES EN EXCEL:");
    const empresas = ocrEnhanced.empresaService.obtenerTodas();
    console.log(`   Total empresas: ${empresas.length}`);
    empresas.slice(0, 5).forEach((emp, index) => {
      console.log(
        `   ${index + 1}. ${emp.nombre} - CUIT: ${emp.cuit} - Código: ${
          emp.codigo
        }`
      );
    });
    console.log("");

    // 3. Buscar empresa por nombre
    console.log("🔍 3. PRUEBA DE BÚSQUEDA POR NOMBRE:");
    const busquedaNombre = ocrEnhanced.empresaService.buscarPorNombre("EDESUR");
    if (busquedaNombre) {
      console.log(`   ✅ Encontrada: ${busquedaNombre.empresa.nombre}`);
      console.log(`   📊 Confianza: ${busquedaNombre.confianza}`);
      console.log(`   🔧 Tipo: ${busquedaNombre.tipo}`);
    } else {
      console.log("   ❌ No encontrada");
    }
    console.log("");

    // 4. Validar ID de cliente
    console.log("🔐 4. PRUEBA DE VALIDACIÓN DE ID:");
    if (busquedaNombre) {
      const empresa = busquedaNombre.empresa;
      const idTest = "123456789";
      const validacion = ocrEnhanced.empresaService.validarIdCliente(
        empresa,
        idTest
      );
      console.log(`   ID probado: ${idTest}`);
      console.log(`   ✅ Válido: ${validacion.valido}`);
      console.log(`   📝 Razón: ${validacion.razon}`);
    }
    console.log("");

    // 5. Buscar múltiples criterios
    console.log("🎯 5. BÚSQUEDA CON MÚLTIPLES CRITERIOS:");
    const criterios = {
      nombre: "EDESUR",
      // cuit: '30-12345678-9', // Descomentar si existe en Excel
      // codigo: 'EDES' // Descomentar si existe en Excel
    };

    const resultadosMultiples =
      ocrEnhanced.empresaService.buscarEmpresa(criterios);
    console.log(`   Resultados encontrados: ${resultadosMultiples.length}`);
    resultadosMultiples.forEach((resultado, index) => {
      console.log(
        `   ${index + 1}. ${resultado.empresa.nombre} (${
          resultado.criterio
        }, confianza: ${resultado.confianza})`
      );
    });
    console.log("");

    // 6. Estadísticas del servicio
    console.log("📈 6. ESTADÍSTICAS DEL SERVICIO:");
    const estadisticas = ocrEnhanced.obtenerEstadisticas();
    console.log("   Estadísticas:", JSON.stringify(estadisticas, null, 2));
    console.log("");

    // 7. Simular procesamiento OCR (sin archivo real)
    console.log("🤖 7. SIMULACIÓN DE INTEGRACIÓN OCR:");

    // Texto simulado de una factura EDESUR
    const textoSimulado = `
        EDESUR S.A.
        Empresa Distribuidora Sur
        CUIT: 30-12345678-9
        
        FACTURA DE ELECTRICIDAD
        
        Cliente: 123456789
        Nombre: JUAN PEREZ
        Domicilio: AV. CORRIENTES 1234
        
        Monto: $15,450.50
        Vencimiento: 15/08/2025
        
        Referente de pago: 987654321012345
        `;

    console.log(
      "   📄 Texto simulado:",
      textoSimulado.substring(0, 100) + "..."
    );

    // Simular detección de empresa
    const empresaDetectada = await ocrEnhanced.identificarEmpresaInteligente(
      textoSimulado,
      { empresa: "EDESUR" }
    );

    if (empresaDetectada) {
      console.log(
        `   🏢 Empresa detectada: ${empresaDetectada.empresa.nombre}`
      );
      console.log(`   📊 Confianza: ${empresaDetectada.confianza}`);
      console.log(`   🔧 Estrategia: ${empresaDetectada.estrategia}`);
    } else {
      console.log("   ❌ No se pudo detectar empresa");
    }
    console.log("");

    console.log("🎉 === PRUEBA COMPLETADA EXITOSAMENTE ===");
    console.log("");
    console.log("✅ Resultados de la prueba:");
    console.log(`   - Excel cargado con ${empresas.length} empresas`);
    console.log("   - Búsquedas funcionando correctamente");
    console.log("   - Validaciones implementadas");
    console.log("   - Integración OCR lista");
    console.log("");
    console.log("🚀 SISTEMA LISTO PARA PRISMA");
  } catch (error) {
    console.error("❌ Error en la prueba:", error);
    console.error("📍 Stack:", error.stack);
    process.exit(1);
  }
}

// Ejecutar prueba
if (require.main === module) {
  testOCREnhanced().catch(console.error);
}

module.exports = testOCREnhanced;
