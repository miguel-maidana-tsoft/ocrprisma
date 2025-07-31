const XLSX = require("xlsx");
const path = require("path");

class EmpresaService {
  constructor() {
    this.empresas = [];
    this.initialized = false;
    this.excelPath = path.join(
      __dirname,
      "../planilla/Lectura facturas IA - Datos de empresas.xlsx"
    );
  }

  /**
   * Inicializa el servicio cargando datos del Excel
   */
  async initialize() {
    try {
      console.log("🏢 Inicializando servicio de empresas...");
      console.log("📁 Ruta del Excel:", this.excelPath);

      // Leer el archivo Excel
      const workbook = XLSX.readFile(this.excelPath);
      const sheetName = workbook.SheetNames[0]; // Primera hoja
      const worksheet = workbook.Sheets[sheetName];

      // Convertir a JSON
      const data = XLSX.utils.sheet_to_json(worksheet);

      console.log("📊 Datos encontrados en Excel:", data.length, "registros");
      console.log(
        "🔍 Estructura del primer registro:",
        Object.keys(data[0] || {})
      );

      // Procesar y limpiar datos
      this.empresas = data
        .map((row, index) => {
          // Mapear columnas dinámicamente
          const keys = Object.keys(row);
          console.log(`📋 Procesando fila ${index + 1}:`, keys);

          // Buscar columnas por patrones flexibles
          const getNombreColumn = () => {
            return keys.find((key) => /empresa|name|nombre/i.test(key));
          };

          const getCuitColumn = () => {
            return keys.find((key) => /cuit/i.test(key));
          };

          const getCodigoColumn = () => {
            return keys.find((key) => /fiid|id|codigo|code/i.test(key));
          };

          const getRubroColumn = () => {
            return keys.find((key) => /rubro|category|categoria/i.test(key));
          };

          const getLongitudColumn = () => {
            return keys.find((key) =>
              /longitud.*desde|minlength|min.*length/i.test(key)
            );
          };

          const getDescripcionColumn = () => {
            return keys.find((key) =>
              /descripcion|description|identificacion|identification/i.test(key)
            );
          };

          const getAyudaColumn = () => {
            return keys.find((key) => /ayuda|help/i.test(key));
          };

          const nombreCol = getNombreColumn();
          const cuitCol = getCuitColumn();
          const codigoCol = getCodigoColumn();
          const rubroCol = getRubroColumn();
          const longitudCol = getLongitudColumn();
          const descripcionCol = getDescripcionColumn();
          const ayudaCol = getAyudaColumn();

          const empresa = {
            id: index + 1,
            nombre: this.cleanString(row[nombreCol] || ""),
            cuit: this.cleanString(row[cuitCol] || ""),
            codigo: this.cleanString(row[codigoCol] || ""),
            rubro: this.cleanString(row[rubroCol] || ""),
            longitudId: this.parseNumber(row[longitudCol]),
            descripcion: this.cleanString(row[descripcionCol] || ""),
            ayuda: this.cleanString(row[ayudaCol] || ""),
            // Datos adicionales que puedan existir
            formatoId: "",
            patronId: "",
            raw: row, // Mantener datos originales por si acaso
          };

          console.log(
            `   Empresa procesada: ${empresa.nombre || "SIN_NOMBRE"} - CUIT: ${
              empresa.cuit || "SIN_CUIT"
            }`
          );
          return empresa;
        })
        .filter((empresa) => empresa.nombre || empresa.cuit || empresa.codigo); // Filtrar registros con al menos un dato

      this.initialized = true;
      console.log(
        "✅ Servicio de empresas inicializado con",
        this.empresas.length,
        "empresas"
      );

      // Mostrar algunas empresas de ejemplo
      console.log("📋 Empresas cargadas:");
      this.empresas.slice(0, 3).forEach((emp) => {
        console.log(
          `   - ${emp.nombre} (CUIT: ${emp.cuit}, Código: ${emp.codigo})`
        );
      });
    } catch (error) {
      console.error(
        "❌ Error inicializando servicio de empresas:",
        error.message
      );
      throw error;
    }
  }

  /**
   * Busca empresa por nombre (búsqueda fuzzy)
   */
  buscarPorNombre(nombre) {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }

    const nombreLimpio = this.cleanString(nombre).toLowerCase();

    // Búsqueda exacta primero
    let resultado = this.empresas.find(
      (emp) => emp.nombre.toLowerCase() === nombreLimpio
    );

    if (resultado) {
      return { empresa: resultado, confianza: 1.0, tipo: "exacta" };
    }

    // Búsqueda por inclusión
    resultado = this.empresas.find(
      (emp) =>
        emp.nombre.toLowerCase().includes(nombreLimpio) ||
        nombreLimpio.includes(emp.nombre.toLowerCase())
    );

    if (resultado) {
      return { empresa: resultado, confianza: 0.8, tipo: "inclusión" };
    }

    // Búsqueda fuzzy simple (palabras clave)
    const palabrasNombre = nombreLimpio.split(/\s+/);
    resultado = this.empresas.find((emp) => {
      const palabrasEmpresa = emp.nombre.toLowerCase().split(/\s+/);
      return palabrasNombre.some((palabra) =>
        palabrasEmpresa.some(
          (palabraEmp) => palabra.length > 3 && palabraEmp.includes(palabra)
        )
      );
    });

    if (resultado) {
      return { empresa: resultado, confianza: 0.6, tipo: "fuzzy" };
    }

    return null;
  }

  /**
   * Busca empresa por CUIT
   */
  buscarPorCuit(cuit) {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }

    const cuitLimpio = this.cleanString(cuit).replace(/[-\s]/g, "");

    const resultado = this.empresas.find(
      (emp) => emp.cuit.replace(/[-\s]/g, "") === cuitLimpio
    );

    return resultado
      ? { empresa: resultado, confianza: 1.0, tipo: "exacta" }
      : null;
  }

  /**
   * Busca empresa por código
   */
  buscarPorCodigo(codigo) {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }

    const codigoLimpio = this.cleanString(codigo).toUpperCase();

    const resultado = this.empresas.find(
      (emp) => emp.codigo.toUpperCase() === codigoLimpio
    );

    return resultado
      ? { empresa: resultado, confianza: 1.0, tipo: "exacta" }
      : null;
  }

  /**
   * Busca empresa usando múltiples criterios
   */
  buscarEmpresa(criterios) {
    const resultados = [];

    if (criterios.nombre) {
      const resultado = this.buscarPorNombre(criterios.nombre);
      if (resultado) resultados.push({ ...resultado, criterio: "nombre" });
    }

    if (criterios.cuit) {
      const resultado = this.buscarPorCuit(criterios.cuit);
      if (resultado) resultados.push({ ...resultado, criterio: "cuit" });
    }

    if (criterios.codigo) {
      const resultado = this.buscarPorCodigo(criterios.codigo);
      if (resultado) resultados.push({ ...resultado, criterio: "codigo" });
    }

    // Ordenar por confianza descendente
    resultados.sort((a, b) => b.confianza - a.confianza);

    return resultados;
  }

  /**
   * Valida ID de cliente según empresa
   */
  validarIdCliente(empresa, idCliente) {
    if (!empresa) return { valido: false, razon: "Empresa no encontrada" };

    const idLimpio = this.cleanString(idCliente);

    // Validar longitud si está definida
    if (empresa.longitudId && idLimpio.length !== empresa.longitudId) {
      return {
        valido: false,
        razon: `Longitud incorrecta. Esperado: ${empresa.longitudId}, encontrado: ${idLimpio.length}`,
      };
    }

    // Validar patrón si está definido
    if (empresa.patronId) {
      try {
        const regex = new RegExp(empresa.patronId);
        if (!regex.test(idLimpio)) {
          return {
            valido: false,
            razon: `No coincide con patrón esperado: ${empresa.patronId}`,
          };
        }
      } catch (error) {
        console.warn("Patrón regex inválido:", empresa.patronId);
      }
    }

    return { valido: true, razon: "ID válido según criterios de empresa" };
  }

  /**
   * Desempata múltiples IDs de cliente
   */
  desempatarIds(empresa, idsEncontrados) {
    if (
      !empresa ||
      !Array.isArray(idsEncontrados) ||
      idsEncontrados.length === 0
    ) {
      return null;
    }

    if (idsEncontrados.length === 1) {
      return idsEncontrados[0];
    }

    // Aplicar validaciones para cada ID
    const idsValidos = idsEncontrados
      .map((id) => ({
        id: id,
        validacion: this.validarIdCliente(empresa, id),
      }))
      .filter((item) => item.validacion.valido);

    if (idsValidos.length === 1) {
      return idsValidos[0].id;
    }

    if (idsValidos.length === 0) {
      // Si ninguno es válido, devolver el primero encontrado
      console.warn("Ningún ID válido encontrado, devolviendo el primero");
      return idsEncontrados[0];
    }

    // Si hay múltiples válidos, aplicar heurísticas adicionales
    // Por ejemplo, preferir IDs más largos o que aparezcan en ciertas posiciones
    console.warn("Múltiples IDs válidos encontrados, aplicando heurísticas");
    return idsValidos[0].id;
  }

  /**
   * Obtiene todas las empresas
   */
  obtenerTodas() {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }
    return this.empresas;
  }

  /**
   * Obtiene estadísticas del servicio
   */
  obtenerEstadisticas() {
    return {
      inicializado: this.initialized,
      totalEmpresas: this.empresas.length,
      empresasConCuit: this.empresas.filter((e) => e.cuit).length,
      empresasConCodigo: this.empresas.filter((e) => e.codigo).length,
      empresasConPatron: this.empresas.filter((e) => e.patronId).length,
    };
  }

  // Métodos auxiliares
  cleanString(str) {
    return (str || "").toString().trim();
  }

  parseNumber(value) {
    const num = parseInt(value);
    return isNaN(num) ? null : num;
  }
}

module.exports = EmpresaService;
