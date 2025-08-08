const DatabaseService = require("./databaseService");

class EmpresaService {
  constructor() {
    this.db = new DatabaseService();
    this.initialized = false;
  }

  /**
   * Inicializa el servicio
   */
  async initialize() {
    try {
      console.log("🏢 Inicializando servicio de empresas con SQLite...");

      this.db = await this.db.init();
      this.initialized = true;

      const stats = await this.db.getStats();
      console.log("✅ Servicio de empresas inicializado");
      console.log(`📊 Total empresas en BD: ${stats.total}`);
      console.log(`🟢 Con CUIT: ${stats.conCuit}`);
    } catch (error) {
      console.error("❌ Error inicializando servicio de empresas:", error);
      throw error;
    }
  }

  /**
   * Busca empresa por nombre (búsqueda fuzzy)
   */
  async buscarPorNombre(nombre) {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }

    const empresas = await this.db.searchEmpresasByNombre(nombre);
    return empresas.length > 0
      ? { empresa: empresas[0], confianza: 0.95 }
      : null;
  }

  /**
   * Busca empresa por CUIT
   */
  async buscarPorCuit(cuit) {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }

    const empresa = await this.db.getEmpresaByCuit(cuit);
    return empresa ? { empresa, confianza: 1.0 } : null;
  }

  /**
   * Busca empresa por código
   */
  async buscarPorCodigo(codigo) {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }

    const empresa = await this.db.getEmpresaByCodigo(codigo);
    return empresa ? { empresa, confianza: 1.0 } : null;
  }

  /**
   * Busca empresa usando múltiples criterios
   */
  async buscarEmpresa(criterios) {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }

    // Intentar búsqueda por CUIT primero
    if (criterios.cuit) {
      const resultado = await this.buscarPorCuit(criterios.cuit);
      if (resultado) return resultado;
    }

    // Luego por código
    if (criterios.codigo) {
      const resultado = await this.buscarPorCodigo(criterios.codigo);
      if (resultado) return resultado;
    }

    // Finalmente por nombre
    if (criterios.nombre) {
      const resultado = await this.buscarPorNombre(criterios.nombre);
      if (resultado) return resultado;
    }

    return null;
  }

  /**
   * Valida ID de cliente según empresa
   */
  validarIdCliente(empresa, idCliente) {
    if (!empresa || !idCliente) {
      return {
        valido: false,
        razon: "Empresa o ID de cliente no proporcionados",
      };
    }

    const id = idCliente.toString().trim();

    // Validaciones básicas
    if (id.length === 0) {
      return { valido: false, razon: "ID vacío" };
    }

    // Validar longitud mínima si está definida
    if (empresa.longitudId && id.length < empresa.longitudId) {
      return {
        valido: false,
        razon: `ID demasiado corto (mínimo ${empresa.longitudId} caracteres)`,
      };
    }

    // Validaciones específicas por empresa
    switch (empresa.codigo) {
      case "AYSA":
        return this.validarIdAYSA(id);
      case "EDENOR":
        return this.validarIdEDENOR(id);
      case "ESUR":
        return this.validarIdEdesur(id);
      case "MTGR":
        return this.validarIdMetrogas(id);
      default:
        return { valido: true, razon: "Validación genérica pasada" };
    }
  }

  // Métodos de validación específicos
  validarIdAYSA(id) {
    // AYSA: números, 8-10 dígitos
    if (!/^\d{8,10}$/.test(id)) {
      return { valido: false, razon: "AYSA requiere 8-10 dígitos numéricos" };
    }
    return { valido: true, razon: "ID AYSA válido" };
  }

  validarIdEDENOR(id) {
    // EDENOR: números, 7-9 dígitos
    if (!/^\d{7,9}$/.test(id)) {
      return { valido: false, razon: "EDENOR requiere 7-9 dígitos numéricos" };
    }
    return { valido: true, razon: "ID EDENOR válido" };
  }

  validarIdEdesur(id) {
    // Edesur: números, 7-9 dígitos
    if (!/^\d{7,9}$/.test(id)) {
      return { valido: false, razon: "Edesur requiere 7-9 dígitos numéricos" };
    }
    return { valido: true, razon: "ID Edesur válido" };
  }

  validarIdMetrogas(id) {
    // Metrogas: números, 6-8 dígitos
    if (!/^\d{6,8}$/.test(id)) {
      return {
        valido: false,
        razon: "Metrogas requiere 6-8 dígitos numéricos",
      };
    }
    return { valido: true, razon: "ID Metrogas válido" };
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
    console.warn("Múltiples IDs válidos encontrados, aplicando heurísticas");
    return idsValidos[0].id;
  }

  /**
   * Obtiene todas las empresas
   */
  async obtenerTodas() {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }

    return await this.db.getAllEmpresas();
  }

  /**
   * Obtiene estadísticas del servicio
   */
  async obtenerEstadisticas() {
    return await this.db.getStats();
  }

  /**
   * Agrega una nueva empresa
   */
  async agregarEmpresa(empresa) {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }

    const id = await this.db.createEmpresa(empresa);
    return id ? true : false;
  }

  /**
   * Agrega múltiples empresas
   */
  async agregarEmpresas(empresas) {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }

    let insertadas = 0;
    for (const empresa of empresas) {
      try {
        await this.db.createEmpresa(empresa);
        insertadas++;
      } catch (error) {
        console.error(`Error insertando empresa ${empresa.nombre}:`, error);
      }
    }

    return insertadas;
  }

  /**
   * Cierra la conexión
   */
  async close() {
    if (this.db) {
      await this.db.close();
    }
    this.initialized = false;
  }

  // Métodos auxiliares para compatibilidad
  cleanString(str) {
    return (str || "").toString().trim();
  }

  parseNumber(value) {
    if (value === null || value === undefined || value === "") return null;
    const num = parseInt(value, 10);
    return isNaN(num) ? null : num;
  }
}

module.exports = EmpresaService;
