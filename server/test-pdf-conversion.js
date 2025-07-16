const path = require("path");
const { spawn } = require("child_process");

async function testPDFConversion() {
  console.log("🧪 Probando conversión PDF directa...");

  const pdfPath = "C:\\Mobile\\OCRPRISMA\\client\\test-images\\edesur.pdf";
  const popplerPath =
    "C:\\poppler\\poppler-24.08.0\\Library\\bin\\pdftoppm.exe";
  const outputPrefix = path.join(
    path.dirname(pdfPath),
    path.basename(pdfPath, ".pdf") + "_test"
  );

  return new Promise((resolve, reject) => {
    const args = [
      "-png", // formato PNG
      "-r",
      "150", // resolución 150 DPI
      pdfPath, // archivo PDF de entrada
      outputPrefix, // prefijo de archivos de salida
    ];

    console.log(`🔧 Ejecutando: ${popplerPath} ${args.join(" ")}`);

    const process = spawn(popplerPath, args);
    let stdout = "";
    let stderr = "";

    process.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    process.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    process.on("close", (code) => {
      if (code === 0) {
        console.log("✅ PDF convertido exitosamente");
        console.log("📋 stdout:", stdout);
        resolve({ stdout, stderr });
      } else {
        console.log("❌ Error en conversión PDF:", stderr);
        reject(new Error(`pdftoppm falló con código ${code}: ${stderr}`));
      }
    });

    process.on("error", (error) => {
      console.log("❌ Error ejecutando pdftoppm:", error.message);
      reject(error);
    });
  });
}

testPDFConversion()
  .then(() => console.log("🎉 Prueba exitosa!"))
  .catch((error) => console.error("💥 Error en prueba:", error.message));
