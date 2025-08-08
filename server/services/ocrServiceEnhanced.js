const OCRService = require("./ocrService");
const EmpresaService = require("./empresaServiceSQLite");

class OCRServiceEnhanced extends OCRService {
  constructor() {
    super();
    this.empresaService = new EmpresaService();
    this.initialized = false;
  }

  /**
   * Inicializa el servicio OCR mejorado con la base de datos de empresas
   */
  async initialize() {
    try {
      console.log("🚀 Inicializando OCR Service Enhanced...");
      await this.empresaService.initialize();
      this.initialized = true;
      console.log("✅ OCR Service Enhanced inicializado correctamente");
    } catch (error) {
      console.error("❌ Error inicializando OCR Service Enhanced:", error);
      throw error;
    }
  }

  /**
   * Procesa imagen/PDF con lógica inteligente de empresas
   */
  async processImageEnhanced(imagePath) {
    if (!this.initialized) {
      throw new Error(
        "Servicio no inicializado. Llame a initialize() primero."
      );
    }

    try {
      console.log("🔍 Iniciando procesamiento OCR mejorado...");

      // 1. Procesamiento OCR básico
      const ocrResult = await this.processImage(imagePath);
      console.log("📄 OCR básico completado");

      // 2. Extracción de datos básicos
      const basicData = this.extractInvoiceData(
        ocrResult.text,
        ocrResult.ocrConfidence
      );
      console.log("📊 Datos básicos extraídos:", basicData);

      // 3. Identificación inteligente de empresa
      const empresaDetectada = await this.identificarEmpresaInteligente(
        ocrResult.text,
        basicData
      );
      console.log("🏢 Empresa detectada:", empresaDetectada);

      // 4. Refinamiento de datos basado en empresa
      let datosRefinados;

      if (empresaDetectada && empresaDetectada.empresa) {
        // Empresa encontrada en BD - procesar normalmente
        datosRefinados = await this.refinarDatosConEmpresa(
          basicData,
          empresaDetectada,
          ocrResult.text
        );
      } else {
        // Empresa no encontrada en BD - devolver información básica con mensaje de error
        datosRefinados = {
          ...basicData,
          empresa_no_encontrada: true,
          empresa_detectada_ocr:
            empresaDetectada?.empresaDetectadaOCR || basicData.empresa,
          mensaje_error:
            empresaDetectada?.mensaje ||
            "No se pudo identificar la empresa en nuestra base de datos.",
        };
      }

      console.log("🎯 Datos refinados:", datosRefinados);

      // 5. Resultado final enriquecido
      const resultado = {
        // Datos OCR originales
        text: ocrResult.text,
        ocrConfidence: ocrResult.ocrConfidence,

        // Empresa identificada
        empresa: empresaDetectada,

        // Datos extraídos y refinados
        datos: datosRefinados,

        // Metadatos del procesamiento
        procesamiento: {
          timestamp: new Date().toISOString(),
          metodo: "OCR Enhanced con Base de Datos",
          version: "2.0",
        },
      };

      console.log("✅ Procesamiento OCR Enhanced completado");
      return resultado;
    } catch (error) {
      console.error("❌ Error en procesamiento OCR Enhanced:", error);
      throw error;
    }
  }

  /**
   * Identifica empresa usando múltiples estrategias
   */
  async identificarEmpresaInteligente(text, basicData) {
    console.log("🤖 Identificando empresa con IA...");

    const candidatos = [];

    // Estrategia 1: Búsqueda por nombre detectado en OCR básico
    if (basicData.empresa) {
      console.log(
        `🔍 Verificando empresa detectada por OCR básico: "${basicData.empresa}"`
      );
      const resultadoNombre = await this.empresaService.buscarPorNombre(
        basicData.empresa
      );
      if (
        resultadoNombre &&
        resultadoNombre.empresa &&
        resultadoNombre.empresa.nombre
      ) {
        console.log(
          `✅ Empresa encontrada en BD: ${resultadoNombre.empresa.nombre}`
        );
        candidatos.push({
          ...resultadoNombre,
          estrategia: "nombre_ocr",
        });
      } else {
        console.log(
          `❌ Empresa "${basicData.empresa}" NO encontrada en base de datos`
        );
        // Devolver un resultado que indique que la empresa no está en BD
        return {
          empresa: null,
          empresaDetectadaOCR: basicData.empresa,
          confianza: 0,
          tipo: "no_encontrada",
          estrategia: "ocr_sin_match",
          mensaje: `La empresa "${basicData.empresa}" fue detectada en la factura pero no está registrada en nuestra base de datos.`,
        };
      }
    }

    // Estrategia 2: Búsqueda por patrones en texto completo
    const palabrasClave = this.extraerPalabrasClave(text);
    console.log(`🔍 Palabras clave extraídas: ${palabrasClave.join(", ")}`);

    for (const palabra of palabrasClave) {
      const resultado = await this.empresaService.buscarPorNombre(palabra);
      if (resultado) {
        console.log(
          `✅ Match por palabra clave "${palabra}": ${resultado.empresa.nombre}`
        );
        candidatos.push({
          ...resultado,
          estrategia: "palabra_clave",
          palabra: palabra,
        });
      }
    }

    // Estrategia 3: Búsqueda por CUIT si se detecta
    const cuitDetectado = this.extraerCuit(text);
    if (cuitDetectado) {
      const resultadoCuit = await this.empresaService.buscarPorCuit(
        cuitDetectado
      );
      if (resultadoCuit) {
        candidatos.push({
          ...resultadoCuit,
          estrategia: "cuit",
          cuit: cuitDetectado,
        });
      }
    }

    // Estrategia 4: Búsqueda por código si se detecta
    const codigoDetectado = this.extraerCodigoEmpresa(text);
    if (codigoDetectado) {
      const resultadoCodigo = await this.empresaService.buscarPorCodigo(
        codigoDetectado
      );
      if (resultadoCodigo) {
        candidatos.push({
          ...resultadoCodigo,
          estrategia: "codigo",
          codigo: codigoDetectado,
        });
      }
    }

    // Si no hay candidatos y había una empresa detectada por OCR
    if (candidatos.length === 0 && basicData.empresa) {
      return {
        empresa: null,
        empresaDetectadaOCR: basicData.empresa,
        confianza: 0,
        tipo: "no_encontrada",
        estrategia: "sin_candidatos",
        mensaje: `La empresa "${basicData.empresa}" fue detectada en la factura pero no está registrada en nuestra base de datos.`,
      };
    }

    // Si no hay candidatos en absoluto
    if (candidatos.length === 0) {
      return {
        empresa: null,
        empresaDetectadaOCR: null,
        confianza: 0,
        tipo: "no_detectada",
        estrategia: "sin_deteccion",
        mensaje:
          "No se pudo identificar ninguna empresa conocida en la factura.",
      };
    }

    // Seleccionar mejor candidato
    console.log(`🎯 Evaluando ${candidatos.length} candidatos`);

    // Ordenar por confianza y estrategia
    candidatos.sort((a, b) => {
      // Priorizar estrategias más confiables
      const prioridadEstrategia = {
        cuit: 4,
        codigo: 3,
        nombre_ocr: 2,
        palabra_clave: 1,
      };

      const prioridadA = prioridadEstrategia[a.estrategia] || 0;
      const prioridadB = prioridadEstrategia[b.estrategia] || 0;

      if (prioridadA !== prioridadB) {
        return prioridadB - prioridadA;
      }

      return b.confianza - a.confianza;
    });

    const empresaSeleccionada = candidatos[0];
    console.log(
      `🎯 Empresa seleccionada: ${empresaSeleccionada.empresa.nombre} (${empresaSeleccionada.estrategia}, confianza: ${empresaSeleccionada.confianza})`
    );

    return empresaSeleccionada;
  }

  /**
   * Refina datos extraídos usando información de la empresa
   */
  async refinarDatosConEmpresa(basicData, empresaDetectada, textCompleto) {
    console.log("🔧 Refinando datos con información de empresa...");

    const datosRefinados = { ...basicData };

    if (!empresaDetectada) {
      console.log("⚠️ Sin empresa detectada, devolviendo datos básicos");
      return datosRefinados;
    }

    const empresa = empresaDetectada.empresa;

    // Refinar código de cliente/pago
    if (basicData.codigo_pago) {
      const validacion = this.empresaService.validarIdCliente(
        empresa,
        basicData.codigo_pago
      );
      datosRefinados.codigo_pago_validacion = validacion;

      if (!validacion.valido) {
        console.log("🔍 Código no válido, buscando alternativas...");
        const codigosAlternativos = this.buscarCodigosAlternativos(
          textCompleto,
          empresa
        );
        if (codigosAlternativos.length > 0) {
          const codigoMejor = this.empresaService.desempatarIds(
            empresa,
            codigosAlternativos
          );
          if (codigoMejor) {
            datosRefinados.codigo_pago = codigoMejor;
            datosRefinados.codigo_pago_refinado = true;
            console.log(`✅ Código refinado: ${codigoMejor}`);
          }
        }
      }
    } else {
      // Si no hay código, intentar extraer específicamente para esta empresa
      console.log(
        "🔍 No hay código detectado, buscando específico para empresa..."
      );
      const codigosEspecificos = this.buscarCodigosAlternativos(
        textCompleto,
        empresa
      );
      if (codigosEspecificos.length > 0) {
        const codigoMejor = this.empresaService.desempatarIds(
          empresa,
          codigosEspecificos
        );
        if (codigoMejor) {
          datosRefinados.codigo_pago = codigoMejor;
          datosRefinados.codigo_pago_detectado_empresa = true;
          console.log(`✅ Código detectado para empresa: ${codigoMejor}`);
        }
      }
    }

    // Actualizar información de empresa
    datosRefinados.empresa = empresa.nombre;
    datosRefinados.empresa_cuit = empresa.cuit;
    datosRefinados.empresa_codigo = empresa.codigo;

    // Recalcular confianza con información de empresa
    datosRefinados.confidence = this.calcularConfianzaConEmpresa(
      datosRefinados,
      empresaDetectada
    );

    return datosRefinados;
  }

  /**
   * Busca códigos alternativos específicos para una empresa
   */
  buscarCodigosAlternativos(text, empresa) {
    const codigos = [];

    // Patrones específicos por empresa
    const patronesEmpresa = {
      EDESUR: [
        /(?:cliente|número|nro\.?|n°)\s*(?:de\s*)?cliente[:\s]*([0-9]{6,20})/gi,
        /(?:cuenta|cta\.?)[:\s]*([0-9]{6,20})/gi,
        /(?:contrato)[:\s]*([0-9]{6,20})/gi,
      ],
      PERSONAL: [
        /(?:referente\s*de\s*pago)[:\s]*([0-9]{6,20})/gi,
        /(?:línea|número)[:\s]*([0-9]{6,20})/gi,
      ],
      MOVISTAR: [
        /(?:cuenta|número\s*de\s*cuenta)[:\s]*([0-9]{6,20})/gi,
        /(?:línea)[:\s]*([0-9]{6,20})/gi,
      ],
    };

    const patrones = patronesEmpresa[empresa.nombre] || [];

    // Aplicar patrones específicos
    for (const patron of patrones) {
      let match;
      patron.lastIndex = 0; // Resetear regex
      while ((match = patron.exec(text)) !== null) {
        const codigo = match[1];
        if (codigo && !codigos.includes(codigo)) {
          codigos.push(codigo);
          console.log(`🔍 Código encontrado con patrón específico: ${codigo}`);
        }
      }
    }

    // Aplicar validaciones de empresa para filtrar
    const codigosValidos = codigos.filter((codigo) => {
      const validacion = this.empresaService.validarIdCliente(empresa, codigo);
      return validacion.valido;
    });

    console.log(
      `📊 Códigos encontrados: ${codigos.length}, válidos: ${codigosValidos.length}`
    );
    return codigosValidos.length > 0 ? codigosValidos : codigos;
  }

  /**
   * Calcula confianza considerando información de empresa
   */
  calcularConfianzaConEmpresa(datos, empresaDetectada) {
    let confianzaBase = datos.confidence || 0;
    let factorEmpresa = 1.0;

    if (empresaDetectada) {
      // Bonus por empresa detectada
      factorEmpresa += 0.1;

      // Bonus adicional por estrategia de detección
      if (empresaDetectada.estrategia === "cuit") {
        factorEmpresa += 0.15;
      } else if (empresaDetectada.estrategia === "codigo") {
        factorEmpresa += 0.1;
      }

      // Bonus por confianza de empresa
      factorEmpresa += (empresaDetectada.confianza / 100) * 0.1;

      // Bonus por validación de código
      if (datos.codigo_pago_validacion && datos.codigo_pago_validacion.valido) {
        factorEmpresa += 0.15;
      }
    }

    const confianzaFinal = Math.min(100, confianzaBase * factorEmpresa);
    console.log(
      `🎯 Confianza con empresa: ${Math.round(
        confianzaFinal
      )}% (base: ${confianzaBase}%, factor: ${factorEmpresa.toFixed(2)})`
    );

    return Math.round(confianzaFinal);
  }

  /**
   * Extrae palabras clave relevantes del texto
   */
  extraerPalabrasClave(text) {
    // Lista de palabras comunes que no son nombres de empresas
    const stopWords = [
      "ARA",
      "ARGENTINA",
      "BUENOS",
      "AIRES",
      "PAGO",
      "TOTAL",
      "VENCIMIENTO",
      "FECHA",
      "SERVICIO",
      "CLIENTE",
    ];

    // Extraer palabras de 4+ letras en mayúsculas (más específico)
    const palabras = text.match(/\b[A-Z]{4,}\b/g) || [];

    // Filtrar stop words y palabras muy comunes
    const palabrasFiltradas = palabras.filter(
      (palabra) =>
        !stopWords.includes(palabra) &&
        palabra.length <= 15 && // Evitar texto corrupto muy largo
        !/^\d+$/.test(palabra) // Evitar números puros
    );

    return [...new Set(palabrasFiltradas)]; // Eliminar duplicados
  }

  /**
   * Extrae CUIT del texto
   */
  extraerCuit(text) {
    const patronCuit = /(\d{2}-\d{8}-\d{1})|(\d{11})/g;
    const match = text.match(patronCuit);
    return match ? match[0] : null;
  }

  /**
   * Extrae código de empresa del texto
   */
  extraerCodigoEmpresa(text) {
    // Buscar patrones típicos de códigos de empresa (4 letras)
    const patronCodigo = /\b[A-Z]{4}\b/g;
    const matches = text.match(patronCodigo);
    return matches ? matches[0] : null;
  }

  /**
   * Obtiene estadísticas del servicio
   */
  async obtenerEstadisticas() {
    return {
      ocrEnhanced: {
        inicializado: this.initialized,
        version: "2.0",
      },
      empresaService: await this.empresaService.obtenerEstadisticas(),
    };
  }
}

module.exports = OCRServiceEnhanced;
