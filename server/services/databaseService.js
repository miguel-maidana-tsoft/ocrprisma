const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

class DatabaseService {
  constructor() {
    this.db = null;
    this.dbPath = path.join(__dirname, "..", "empresas.db");
  }

  async init() {
    const SQL = await initSqlJs();

    if (fs.existsSync(this.dbPath)) {
      const filebuffer = fs.readFileSync(this.dbPath);
      this.db = new SQL.Database(filebuffer);
    } else {
      this.db = new SQL.Database();
    }

    await this.createTables();
    return this;
  }

  async createTables() {
    const createTableSQL = `
            CREATE TABLE IF NOT EXISTS empresas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                cuit TEXT, 
                codigo TEXT UNIQUE,
                rubro TEXT,
                longitudId TEXT,
                descripcion TEXT,
                ayuda TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;

    // Crear índice para CUIT solo para valores no nulos
    const createCuitIndexSQL = `
            CREATE UNIQUE INDEX IF NOT EXISTS idx_empresas_cuit 
            ON empresas(cuit) WHERE cuit IS NOT NULL AND cuit != ''
        `;

    try {
      this.db.run(createTableSQL);
      this.db.run(createCuitIndexSQL);
      this.save();
    } catch (error) {
      console.error("Error creando tablas:", error);
      throw error;
    }
  }

  save() {
    const data = this.db.export();
    fs.writeFileSync(this.dbPath, data);
  }

  // Obtener estadísticas
  async getStats() {
    try {
      // Usar exec() que funciona mejor con sql.js
      const totalResult = this.db.exec(
        "SELECT COUNT(*) as total FROM empresas"
      );
      const conCuitResult = this.db.exec(
        "SELECT COUNT(*) as conCuit FROM empresas WHERE cuit IS NOT NULL AND cuit != ''"
      );
      const conCodigoResult = this.db.exec(
        "SELECT COUNT(*) as conCodigo FROM empresas WHERE codigo IS NOT NULL AND codigo != ''"
      );

      const total = totalResult[0] ? totalResult[0].values[0][0] : 0;
      const conCuit = conCuitResult[0] ? conCuitResult[0].values[0][0] : 0;
      const conCodigo = conCodigoResult[0]
        ? conCodigoResult[0].values[0][0]
        : 0;

      return {
        total,
        conCuit,
        sinCuit: total - conCuit,
        conCodigo,
        sinCodigo: total - conCodigo,
      };
    } catch (error) {
      console.error("Error obteniendo estadísticas:", error);
      throw error;
    }
  }

  // Crear empresa
  async createEmpresa(empresa) {
    const { nombre, cuit, codigo, rubro, longitudId, descripcion, ayuda } =
      empresa;

    // Convertir cadenas vacías a null para CUIT
    const cuitValue = cuit && cuit.trim() !== "" ? cuit.trim() : null;

    const sql = `
            INSERT INTO empresas (nombre, cuit, codigo, rubro, longitudId, descripcion, ayuda)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

    try {
      const stmt = this.db.prepare(sql);
      stmt.run([
        nombre,
        cuitValue,
        codigo,
        rubro,
        longitudId,
        descripcion,
        ayuda,
      ]);
      stmt.free();
      this.save();
      return true;
    } catch (error) {
      console.error("Error creando empresa:", error);
      throw error;
    }
  }

  // Obtener todas las empresas
  async getAllEmpresas() {
    try {
      const result = this.db.exec("SELECT * FROM empresas ORDER BY nombre");
      if (!result[0]) return [];

      const empresas = [];
      const columns = result[0].columns;
      const values = result[0].values;

      for (const row of values) {
        const empresa = {};
        columns.forEach((col, index) => {
          empresa[col] = row[index];
        });
        empresas.push(empresa);
      }

      return empresas;
    } catch (error) {
      console.error("Error obteniendo empresas:", error);
      throw error;
    }
  }

  // Búsqueda exacta por CUIT
  async getEmpresaByCuit(cuit) {
    if (!cuit || cuit.trim() === "") return null;

    try {
      const stmt = this.db.prepare("SELECT * FROM empresas WHERE cuit = ?");
      stmt.bind([cuit.trim()]);

      if (stmt.step()) {
        const empresa = stmt.getAsObject();
        stmt.free();
        return empresa;
      }

      stmt.free();
      return null;
    } catch (error) {
      console.error("Error obteniendo empresa por CUIT:", error);
      throw error;
    }
  }

  // Búsqueda exacta por código
  async getEmpresaByCodigo(codigo) {
    if (!codigo || codigo.trim() === "") return null;

    try {
      const stmt = this.db.prepare("SELECT * FROM empresas WHERE codigo = ?");
      stmt.bind([codigo.trim()]);

      if (stmt.step()) {
        const empresa = stmt.getAsObject();
        stmt.free();
        return empresa;
      }

      stmt.free();
      return null;
    } catch (error) {
      console.error("Error obteniendo empresa por código:", error);
      throw error;
    }
  }

  // Búsqueda difusa por nombre
  async searchEmpresasByNombre(nombre) {
    if (!nombre || nombre.trim() === "") return [];

    try {
      const searchTerm = `%${nombre.trim().toLowerCase()}%`;
      const stmt = this.db.prepare(
        "SELECT * FROM empresas WHERE LOWER(nombre) LIKE ? ORDER BY nombre"
      );
      stmt.bind([searchTerm]);

      const empresas = [];
      while (stmt.step()) {
        empresas.push(stmt.getAsObject());
      }

      stmt.free();
      return empresas;
    } catch (error) {
      console.error("Error buscando empresas por nombre:", error);
      throw error;
    }
  }

  // Cerrar conexión
  close() {
    if (this.db) {
      this.db.close();
    }
  }
}

module.exports = DatabaseService;
