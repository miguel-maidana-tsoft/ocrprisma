const XLSX = require("xlsx");
const path = require("path");
const DatabaseService = require("./services/databaseService");

async function diagnosticMigration() {
  console.log("🔍 === DIAGNÓSTICO DE MIGRACIÓN ===\n");

  const excelPath = path.join(
    __dirname,
    "planilla/Lectura facturas IA - Datos de empresas.xlsx"
  );
  const db = new DatabaseService();

  try {
    // 1. Leer datos del Excel RAW
    console.log("1️⃣ LEYENDO EXCEL RAW...");
    const workbook = XLSX.readFile(excelPath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const excelData = XLSX.utils.sheet_to_json(worksheet);

    console.log(`📊 Total registros en Excel: ${excelData.length}\n`);

    // Mostrar todos los registros RAW
    console.log("📋 REGISTROS RAW DEL EXCEL:");
    console.log("=".repeat(80));

    excelData.forEach((row, index) => {
      console.log(`\n${index + 1}. REGISTRO RAW:`);
      console.log(`   Claves encontradas: [${Object.keys(row).join(", ")}]`);

      Object.entries(row).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          console.log(`   ${key}: "${value}"`);
        }
      });

      if (Object.keys(row).length === 0) {
        console.log("   ❌ REGISTRO VACÍO");
      }
    });

    // 2. Procesar datos como lo hace el migrador
    console.log("\n2️⃣ PROCESANDO DATOS COMO EL MIGRADOR...\n");

    const empresasProcesadas = excelData.map((row, index) => {
      const keys = Object.keys(row);

      console.log(`\n📋 Procesando fila ${index + 1}:`);
      console.log(`   Claves: [${keys.join(", ")}]`);

      // Buscar columnas por patrones flexibles
      const getNombreColumn = () =>
        keys.find((key) => /empresa|name|nombre/i.test(key));
      const getCuitColumn = () => keys.find((key) => /cuit/i.test(key));
      const getCodigoColumn = () =>
        keys.find((key) => /fiid|id|codigo|code/i.test(key));
      const getRubroColumn = () =>
        keys.find((key) => /rubro|category|categoria/i.test(key));
      const getLongitudColumn = () =>
        keys.find((key) => /longitud.*desde|minlength|min.*length/i.test(key));
      const getDescripcionColumn = () =>
        keys.find((key) =>
          /descripcion|description|identificacion|identification/i.test(key)
        );
      const getAyudaColumn = () => keys.find((key) => /ayuda|help/i.test(key));

      const nombreCol = getNombreColumn();
      const cuitCol = getCuitColumn();
      const codigoCol = getCodigoColumn();
      const rubroCol = getRubroColumn();
      const longitudCol = getLongitudColumn();
      const descripcionCol = getDescripcionColumn();
      const ayudaCol = getAyudaColumn();

      console.log(
        `   Nombre columna: ${nombreCol} = "${row[nombreCol] || "VACÍO"}"`
      );
      console.log(`   CUIT columna: ${cuitCol} = "${row[cuitCol] || "VACÍO"}"`);
      console.log(
        `   Código columna: ${codigoCol} = "${row[codigoCol] || "VACÍO"}"`
      );

      const empresa = {
        fila: index + 1,
        nombre: cleanString(row[nombreCol] || ""),
        cuit: cleanString(row[cuitCol] || ""),
        codigo: cleanString(row[codigoCol] || ""),
        rubro: cleanString(row[rubroCol] || ""),
        longitudId: parseNumber(row[longitudCol]),
        descripcion: cleanString(row[descripcionCol] || ""),
        ayuda: cleanString(row[ayudaCol] || ""),
        formatoId: "",
        patronId: "",
        raw: row,
      };

      console.log(
        `   ✅ Empresa procesada: "${empresa.nombre}" - CUIT: "${empresa.cuit}" - Código: "${empresa.codigo}"`
      );

      return empresa;
    });

    // 3. Filtrar como lo hace el migrador
    console.log("\n3️⃣ APLICANDO FILTROS...\n");

    const empresasValidas = empresasProcesadas.filter((empresa, index) => {
      const esValida = empresa.nombre || empresa.cuit || empresa.codigo;

      console.log(
        `Fila ${empresa.fila}: ${esValida ? "✅ VÁLIDA" : "❌ FILTRADA"}`
      );
      if (!esValida) {
        console.log(
          `   Razón: Sin nombre (${empresa.nombre}), sin CUIT (${empresa.cuit}), sin código (${empresa.codigo})`
        );
      }

      return esValida;
    });

    console.log(
      `\n📊 Empresas válidas después del filtro: ${empresasValidas.length}/${empresasProcesadas.length}`
    );

    // 4. Comparar con la base de datos
    console.log("\n4️⃣ COMPARANDO CON BASE DE DATOS...\n");

    await db.initialize();
    const empresasEnBD = db.obtenerTodas();

    console.log(`📊 Empresas en BD: ${empresasEnBD.length}`);
    console.log(`📊 Empresas procesadas válidas: ${empresasValidas.length}`);
    console.log(
      `📊 Diferencia: ${empresasValidas.length - empresasEnBD.length}`
    );

    // Mostrar cuáles faltan
    if (empresasValidas.length > empresasEnBD.length) {
      console.log("\n❌ EMPRESAS QUE DEBERÍAN ESTAR PERO NO ESTÁN EN BD:");

      empresasValidas.forEach((empresaExcel) => {
        const existeEnBD = empresasEnBD.some(
          (empresaBD) =>
            empresaBD.nombre === empresaExcel.nombre ||
            empresaBD.codigo === empresaExcel.codigo ||
            (empresaBD.cuit &&
              empresaExcel.cuit &&
              empresaBD.cuit === empresaExcel.cuit)
        );

        if (!existeEnBD) {
          console.log(
            `   🔍 FALTANTE: "${empresaExcel.nombre}" - CUIT: "${empresaExcel.cuit}" - Código: "${empresaExcel.codigo}"`
          );
          console.log(`        Fila original: ${empresaExcel.fila}`);
          console.log(
            `        Datos raw: ${JSON.stringify(empresaExcel.raw, null, 8)}`
          );
        }
      });
    }
  } catch (error) {
    console.error("\n❌ ERROR EN DIAGNÓSTICO:", error);
  } finally {
    await db.close();
  }

  // Funciones auxiliares
  function cleanString(str) {
    return (str || "").toString().trim();
  }

  function parseNumber(value) {
    if (value === null || value === undefined || value === "") return null;
    const num = parseInt(value, 10);
    return isNaN(num) ? null : num;
  }
}

// Ejecutar
diagnosticMigration().catch(console.error);
