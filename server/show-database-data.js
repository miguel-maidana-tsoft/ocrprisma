const DatabaseService = require("./services/databaseService");

async function showAllData() {
  console.log("🔍 === CONSULTA COMPLETA DE LA BASE DE DATOS ===\n");

  const db = new DatabaseService();

  try {
    // Inicializar base de datos
    await db.initialize();

    // Obtener todas las empresas
    console.log("📊 TODAS LAS EMPRESAS EN LA BASE DE DATOS:\n");
    const empresas = db.obtenerTodas();

    if (empresas.length === 0) {
      console.log("❌ No hay empresas en la base de datos");
      return;
    }

    console.log(`🏢 Total de empresas encontradas: ${empresas.length}\n`);
    console.log("=".repeat(120));
    console.log(
      "ID".padEnd(4) +
        "NOMBRE".padEnd(25) +
        "CUIT".padEnd(15) +
        "CÓDIGO".padEnd(10) +
        "RUBRO".padEnd(20) +
        "LONGITUD".padEnd(10) +
        "ACTIVA"
    );
    console.log("=".repeat(120));

    empresas.forEach((empresa) => {
      const id = (empresa.id || "").toString().padEnd(4);
      const nombre = (empresa.nombre || "N/A").substring(0, 24).padEnd(25);
      const cuit = (empresa.cuit || "N/A").padEnd(15);
      const codigo = (empresa.codigo || "N/A").padEnd(10);
      const rubro = (empresa.rubro || "N/A").substring(0, 19).padEnd(20);
      const longitud = (empresa.longitudId || "N/A").toString().padEnd(10);
      const activa = empresa.activa ? "✅" : "❌";

      console.log(`${id}${nombre}${cuit}${codigo}${rubro}${longitud}${activa}`);
    });

    console.log("=".repeat(120));

    // Mostrar detalles completos de las primeras empresas
    console.log("\n📋 DETALLES COMPLETOS DE LAS PRIMERAS 5 EMPRESAS:\n");

    empresas.slice(0, 5).forEach((empresa, index) => {
      console.log(`\n${index + 1}. 🏢 ${empresa.nombre || "SIN NOMBRE"}`);
      console.log(`   🆔 ID: ${empresa.id}`);
      console.log(`   🔢 CUIT: ${empresa.cuit || "No especificado"}`);
      console.log(`   🏷️  Código/FIID: ${empresa.codigo || "No especificado"}`);
      console.log(`   📂 Rubro: ${empresa.rubro || "No especificado"}`);
      console.log(
        `   📏 Longitud ID: ${empresa.longitudId || "No especificado"}`
      );
      console.log(
        `   📝 Descripción: ${empresa.descripcion || "No especificada"}`
      );
      console.log(`   ❓ Ayuda: ${empresa.ayuda || "No especificada"}`);
      console.log(
        `   📅 Creación: ${empresa.fechaCreacion || "No especificada"}`
      );
      console.log(
        `   🔄 Actualización: ${
          empresa.fechaActualizacion || "No especificada"
        }`
      );
      console.log(`   ✅ Activa: ${empresa.activa ? "Sí" : "No"}`);
      console.log("   " + "-".repeat(60));
    });

    // Estadísticas
    console.log("\n📈 ESTADÍSTICAS DE LA BASE DE DATOS:\n");
    const stats = db.obtenerEstadisticas();

    console.log(`📊 Total empresas: ${stats.totalEmpresas}`);
    console.log(`🟢 Empresas activas: ${stats.empresasActivas}`);
    console.log(`🆔 Empresas con CUIT: ${stats.empresasConCuit}`);
    console.log(`🏷️  Empresas con código: ${stats.empresasConCodigo}`);

    // Análisis por rubro
    console.log("\n📂 ANÁLISIS POR RUBRO:\n");
    const rubroStats = {};
    empresas.forEach((empresa) => {
      const rubro = empresa.rubro || "Sin rubro";
      rubroStats[rubro] = (rubroStats[rubro] || 0) + 1;
    });

    Object.entries(rubroStats)
      .sort((a, b) => b[1] - a[1])
      .forEach(([rubro, count]) => {
        console.log(`   📂 ${rubro}: ${count} empresas`);
      });
  } catch (error) {
    console.error("\n❌ ERROR AL CONSULTAR BASE DE DATOS:");
    console.error(error);
  } finally {
    await db.close();
  }
}

// Ejecutar si se llama directamente
if (require.main === module) {
  showAllData().catch(console.error);
}

module.exports = showAllData;
