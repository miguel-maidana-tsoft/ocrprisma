const EmpresaService = require("./services/empresaServiceSQLite");

async function testSQLiteService() {
  console.log("🧪 === PRUEBA DE SERVICIO SQLITE ===\n");

  const empresaService = new EmpresaService();

  try {
    // 1. Inicializar servicio
    console.log("1️⃣ Inicializando servicio...");
    await empresaService.initialize();

    // 2. Mostrar estadísticas
    console.log("\n2️⃣ Estadísticas de la base de datos:");
    const stats = empresaService.obtenerEstadisticas();
    console.log("   📊 Total empresas:", stats.totalEmpresas);
    console.log("   🟢 Empresas activas:", stats.empresasActivas);
    console.log("   🆔 Con CUIT:", stats.empresasConCuit);
    console.log("   🔢 Con código:", stats.empresasConCodigo);

    // 3. Obtener algunas empresas
    console.log("\n3️⃣ Ejemplos de empresas en BD:");
    const empresas = empresaService.obtenerTodas();
    empresas.slice(0, 5).forEach((emp, i) => {
      console.log(
        `   ${i + 1}. ${emp.nombre} - CUIT: ${emp.cuit || "N/A"} - Código: ${
          emp.codigo || "N/A"
        }`
      );
    });

    // 4. Probar búsquedas
    console.log("\n4️⃣ Probando búsquedas:");

    // Buscar por nombre
    if (empresas.length > 0) {
      const empresaTest = empresas[0];
      console.log(`\n   🔍 Buscando "${empresaTest.nombre}" por nombre:`);

      const resultadoNombre = empresaService.buscarPorNombre(
        empresaTest.nombre
      );
      if (resultadoNombre) {
        console.log(
          `      ✅ Encontrada: ${resultadoNombre.empresa.nombre} (confianza: ${resultadoNombre.confianza})`
        );
      } else {
        console.log("      ❌ No encontrada");
      }

      // Buscar por CUIT si existe
      if (empresaTest.cuit) {
        console.log(`\n   🔍 Buscando "${empresaTest.cuit}" por CUIT:`);
        const resultadoCuit = empresaService.buscarPorCuit(empresaTest.cuit);
        if (resultadoCuit) {
          console.log(`      ✅ Encontrada: ${resultadoCuit.empresa.nombre}`);
        } else {
          console.log("      ❌ No encontrada");
        }
      }

      // Buscar por código si existe
      if (empresaTest.codigo) {
        console.log(`\n   🔍 Buscando "${empresaTest.codigo}" por código:`);
        const resultadoCodigo = empresaService.buscarPorCodigo(
          empresaTest.codigo
        );
        if (resultadoCodigo) {
          console.log(`      ✅ Encontrada: ${resultadoCodigo.empresa.nombre}`);
        } else {
          console.log("      ❌ No encontrada");
        }
      }
    }

    // 5. Búsqueda múltiple
    console.log("\n5️⃣ Búsqueda con múltiples criterios:");
    const criterios = {
      nombre: "EDESUR",
      // Agregar más criterios si existen en tu BD
    };

    const resultadosMultiples = empresaService.buscarEmpresa(criterios);
    console.log(`   📋 ${resultadosMultiples.length} resultados encontrados`);

    resultadosMultiples.forEach((resultado, i) => {
      console.log(
        `   ${i + 1}. ${resultado.empresa.nombre} - Confianza: ${
          resultado.confianza
        } (${resultado.criterio})`
      );
    });

    // 6. Validación de ID de cliente
    if (empresas.length > 0) {
      console.log("\n6️⃣ Prueba de validación de ID de cliente:");
      const empresa = empresas[0];
      const idTest = "123456789";

      const validacion = empresaService.validarIdCliente(empresa, idTest);
      console.log(`   ID probado: ${idTest}`);
      console.log(`   ✅ Válido: ${validacion.valido}`);
      console.log(`   📝 Razón: ${validacion.razon}`);
    }

    console.log("\n✅ === PRUEBA COMPLETADA EXITOSAMENTE ===");
    console.log("🚀 El servicio SQLite está funcionando correctamente");
  } catch (error) {
    console.error("\n❌ === ERROR EN LA PRUEBA ===");
    console.error(error);
  } finally {
    await empresaService.close();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  testSQLiteService().catch(console.error);
}

module.exports = testSQLiteService;
