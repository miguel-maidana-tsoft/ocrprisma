const DatabaseService = require("./services/databaseService");

async function verifyData() {
  console.log("🔍 === VERIFICACIÓN DE DATOS MIGRADOS ===\n");

  try {
    const dbService = new DatabaseService();
    const db = await dbService.init();

    console.log("✅ Base de datos conectada\n");

    // Obtener estadísticas
    const stats = await db.getStats();
    console.log("📊 ESTADÍSTICAS:");
    console.log(`   • Total empresas: ${stats.total}`);
    console.log(`   • Con CUIT: ${stats.conCuit}`);
    console.log(`   • Sin CUIT: ${stats.sinCuit}`);
    console.log(`   • Con código: ${stats.conCodigo}\n`);

    // Obtener todas las empresas
    const empresas = await db.getAllEmpresas();
    console.log("📋 TODAS LAS EMPRESAS:");
    empresas.forEach((empresa, index) => {
      console.log(`   ${index + 1}. ${empresa.nombre}`);
      console.log(`      CUIT: ${empresa.cuit || "Sin CUIT"}`);
      console.log(`      Código: ${empresa.codigo || "Sin código"}`);
      console.log(`      Rubro: ${empresa.rubro || "Sin rubro"}`);
      console.log("      ---");
    });

    // Buscar específicamente Claro y Edesur
    console.log("\n🔎 VERIFICANDO EMPRESAS PROBLEMA:");

    const claro = await db.searchEmpresasByNombre("claro");
    console.log(`   • Claro encontradas: ${claro.length}`);
    if (claro.length > 0) {
      claro.forEach((c) =>
        console.log(`     - ${c.nombre} (${c.codigo || "sin código"})`)
      );
    }

    const edesur = await db.searchEmpresasByNombre("edesur");
    console.log(`   • Edesur encontradas: ${edesur.length}`);
    if (edesur.length > 0) {
      edesur.forEach((e) =>
        console.log(`     - ${e.nombre} (${e.codigo || "sin código"})`)
      );
    }

    // Búsqueda por códigos específicos
    const cti = await db.getEmpresaByCodigo("CTI");
    console.log(`   • Código CTI: ${cti ? cti.nombre : "NO ENCONTRADO"}`);

    const esur = await db.getEmpresaByCodigo("ESUR");
    console.log(`   • Código ESUR: ${esur ? esur.nombre : "NO ENCONTRADO"}`);

    db.close();
  } catch (error) {
    console.error("❌ Error:", error);
  }
}

verifyData();
