const EmpresaService = require("./services/empresaService");

async function testSimple() {
  console.log("🧪 === PRUEBA SIMPLE DEL EXCEL ===");

  try {
    const empresaService = new EmpresaService();
    console.log("📁 Inicializando servicio...");

    await empresaService.initialize();

    console.log("✅ Servicio inicializado");
    console.log("📊 Estadísticas:", empresaService.obtenerEstadisticas());

    const empresas = empresaService.obtenerTodas();
    console.log(`📋 Total empresas: ${empresas.length}`);

    if (empresas.length > 0) {
      console.log("📄 Primera empresa:", empresas[0]);
    }
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error("📍 Stack completo:", error.stack);
  }
}

testSimple();
