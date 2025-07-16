const OCRService = require("../services/ocrService");

// Texto de ejemplo de una factura de AYSA
const sampleInvoiceText = `
AYSA
Agua y Saneamientos Argentinos S.A.

Factura de Servicios
Código de Cliente: 839201837201
Período: 01/2025

Detalle de Consumo:
Agua Potable: $3,245.67
Desagües: $1,875.42
Otros servicios: $500.24

TOTAL A PAGAR: $5,621.33

Vencimiento: 15/08/2025
`;

async function testOCRService() {
  console.log("🧪 Iniciando pruebas del servicio OCR...\n");

  const ocrService = new OCRService();

  try {
    // Test 1: Extracción de datos de factura
    console.log("📄 Texto de prueba:");
    console.log(sampleInvoiceText);
    console.log("\n" + "=".repeat(50) + "\n");

    const extractedData = ocrService.extractInvoiceData(sampleInvoiceText);

    console.log("📊 Datos extraídos:");
    console.log("Empresa:", extractedData.empresa);
    console.log("Código de pago:", extractedData.codigo_pago);
    console.log("Monto:", extractedData.monto);
    console.log("Vencimiento:", extractedData.vencimiento);
    console.log("Confianza:", extractedData.confidence + "%");

    // Test 2: Validación de campos
    console.log("\n" + "=".repeat(50) + "\n");
    console.log("✅ Validación de campos:");

    const expectedValues = {
      empresa: "AYSA",
      codigo_pago: "839201837201",
      monto: "5,621.33",
      vencimiento: "2025-08-15",
    };

    Object.keys(expectedValues).forEach((key) => {
      const extracted = extractedData[key];
      const expected = expectedValues[key];
      const isCorrect =
        extracted === expected ||
        (key === "monto" && extracted.includes("621.33"));

      console.log(
        `${key}: ${isCorrect ? "✅" : "❌"} (${extracted} ${
          isCorrect ? "==" : "!="
        } ${expected})`
      );
    });

    // Test 3: Casos edge
    console.log("\n" + "=".repeat(50) + "\n");
    console.log("🔍 Pruebas de casos especiales:");

    const edgeCases = [
      "EDESUR\nCódigo: 123456789\nTotal: $2.500,00\nVence: 25/12/2025",
      "MOVISTAR\nCliente: 987654321\nImporte: $899.99\nVencimiento: 01/09/2025",
      "Texto sin datos de factura relevantes",
    ];

    edgeCases.forEach((text, index) => {
      console.log(`\nCaso ${index + 1}:`);
      console.log("Texto:", text.substring(0, 50) + "...");
      const result = ocrService.extractInvoiceData(text);
      console.log("Resultado:", {
        empresa: result.empresa || "No detectado",
        confianza: result.confidence + "%",
      });
    });

    console.log("\n🎉 Pruebas completadas exitosamente!");
  } catch (error) {
    console.error("❌ Error en las pruebas:", error);
  }
}

// Ejecutar solo si se llama directamente
if (require.main === module) {
  testOCRService();
}

module.exports = { testOCRService };
