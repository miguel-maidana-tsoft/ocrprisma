const XLSX = require("xlsx");
const path = require("path");
const DatabaseService = require("./services/databaseService");

class ExcelToSQLiteMigration {
  constructor() {
    this.db = null;
    this.excelPath = path.join(
      __dirname,
      "planilla/Lectura facturas IA - Datos de empresas.xlsx"
    );
  }

  /**
   * Ejecuta la migración completa
   */
  async migrate() {
    console.log("🔄 === MIGRACIÓN DE EXCEL A SQLITE ===\n");

    try {
      // 1. Inicializar base de datos
      console.log("1️⃣ Inicializando base de datos...");
      const dbService = new DatabaseService();
      this.db = await dbService.init();

      // 2. Leer datos del Excel
      console.log("2️⃣ Leyendo datos del Excel...");
      const empresasExcel = await this.readExcelData();

      // 3. Migrar datos
      console.log("3️⃣ Migrando datos a SQLite...");
      const insertadas = await this.insertEmpresas(empresasExcel);

      // 4. Verificar migración
      console.log("4️⃣ Verificando migración...");
      await this.verifyMigration();

      console.log("\n✅ === MIGRACIÓN COMPLETADA EXITOSAMENTE ===");
      console.log(`📊 Total empresas migradas: ${insertadas}`);
    } catch (error) {
      console.error("\n❌ === ERROR EN LA MIGRACIÓN ===");
      console.error(error);
      throw error;
    } finally {
      if (this.db) {
        this.db.close();
      }
    }
  }

  /**
   * Lee los datos del archivo Excel
   */
  async readExcelData() {
    console.log("📁 Leyendo archivo:", this.excelPath);

    const workbook = XLSX.readFile(this.excelPath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    console.log(`📊 Encontrados ${data.length} registros en Excel`);

    // Procesar y limpiar datos
    const empresas = data
      .map((row, index) => {
        const keys = Object.keys(row);

        // Buscar columnas por patrones flexibles
        const getNombreColumn = () =>
          keys.find((key) => /empresa|name|nombre/i.test(key));
        const getCuitColumn = () => keys.find((key) => /cuit/i.test(key));
        const getCodigoColumn = () =>
          keys.find((key) => /fiid|id|codigo|code/i.test(key));
        const getRubroColumn = () =>
          keys.find((key) => /rubro|category|categoria/i.test(key));
        const getLongitudColumn = () =>
          keys.find((key) =>
            /longitud.*desde|minlength|min.*length/i.test(key)
          );
        const getDescripcionColumn = () =>
          keys.find((key) =>
            /descripcion|description|identificacion|identification/i.test(key)
          );
        const getAyudaColumn = () =>
          keys.find((key) => /ayuda|help/i.test(key));

        const nombreCol = getNombreColumn();
        const cuitCol = getCuitColumn();
        const codigoCol = getCodigoColumn();
        const rubroCol = getRubroColumn();
        const longitudCol = getLongitudColumn();
        const descripcionCol = getDescripcionColumn();
        const ayudaCol = getAyudaColumn();

        return {
          nombre: this.cleanString(row[nombreCol] || ""),
          cuit: this.cleanString(row[cuitCol] || ""),
          codigo: this.cleanString(row[codigoCol] || ""),
          rubro: this.cleanString(row[rubroCol] || ""),
          longitudId: this.parseNumber(row[longitudCol]),
          descripcion: this.cleanString(row[descripcionCol] || ""),
          ayuda: this.cleanString(row[ayudaCol] || ""),
          formatoId: "",
          patronId: "",
        };
      })
      .filter((empresa) => empresa.nombre || empresa.cuit || empresa.codigo); // Filtrar registros válidos

    console.log(
      `✅ ${empresas.length} empresas procesadas y listas para migrar`
    );

    // Mostrar algunos ejemplos
    if (empresas.length > 0) {
      console.log("\n📋 Ejemplos de empresas procesadas:");
      empresas.slice(0, 3).forEach((emp, i) => {
        console.log(
          `   ${i + 1}. ${emp.nombre} - CUIT: ${emp.cuit || "N/A"} - Código: ${
            emp.codigo || "N/A"
          }`
        );
      });
    }

    return empresas;
  }

  /**
   * Inserta las empresas en la base de datos
   */
  async insertEmpresas(empresas) {
    let insertadas = 0;
    let errores = 0;

    console.log(`📥 Insertando ${empresas.length} empresas...`);

    for (let i = 0; i < empresas.length; i++) {
      const empresa = empresas[i];
      try {
        await this.db.createEmpresa(empresa);
        insertadas++;

        if (insertadas % 5 === 0) {
          console.log(
            `   ✅ Insertadas ${insertadas}/${empresas.length} empresas`
          );
        }
      } catch (error) {
        errores++;
        console.log(
          `   ❌ Error insertando empresa "${empresa.nombre}": ${error.message}`
        );
      }
    }

    console.log(`📊 Resumen: ${insertadas} insertadas, ${errores} errores`);
    return insertadas;
  }

  /**
   * Verifica que la migración fue exitosa
   */
  async verifyMigration() {
    const estadisticas = await this.db.getStats();
    console.log("📊 Estadísticas de la base de datos:");
    console.log(`   • Total empresas: ${estadisticas.total}`);
    console.log(`   • Con CUIT: ${estadisticas.conCuit}`);
    console.log(`   • Sin CUIT: ${estadisticas.sinCuit}`);
    console.log(`   • Con código: ${estadisticas.conCodigo}`);

    // Probar algunas búsquedas
    console.log("\n🔍 Probando búsquedas:");

    const empresas = await this.db.getAllEmpresas();
    if (empresas.length > 0) {
      const empresaTest = empresas[0];
      console.log(`   • Buscando "${empresaTest.nombre}"...`);

      const resultado = await this.db.searchEmpresasByNombre(
        empresaTest.nombre
      );
      if (resultado && resultado.length > 0) {
        console.log(`     ✅ Encontrada: ${resultado[0].nombre}`);
      } else {
        console.log(`     ❌ No encontrada`);
      }

      // Probar búsqueda por CUIT si tiene
      if (empresaTest.cuit) {
        const resultadoCuit = await this.db.getEmpresaByCuit(empresaTest.cuit);
        if (resultadoCuit) {
          console.log(
            `     ✅ Búsqueda por CUIT exitosa: ${resultadoCuit.nombre}`
          );
        }
      }

      // Probar búsqueda por código si tiene
      if (empresaTest.codigo) {
        const resultadoCodigo = await this.db.getEmpresaByCodigo(
          empresaTest.codigo
        );
        if (resultadoCodigo) {
          console.log(
            `     ✅ Búsqueda por código exitosa: ${resultadoCodigo.nombre}`
          );
        }
      }
    }

    console.log("✅ Verificación completada");
  }

  // Métodos auxiliares
  cleanString(str) {
    return (str || "").toString().trim();
  }

  parseNumber(value) {
    if (value === null || value === undefined || value === "") return null;
    const num = parseInt(value, 10);
    return isNaN(num) ? null : num;
  }
}

// Ejecutar migración si se llama directamente
if (require.main === module) {
  const migration = new ExcelToSQLiteMigration();
  migration.migrate().catch(console.error);
}

module.exports = ExcelToSQLiteMigration;
