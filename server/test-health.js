const http = require("http");

// Probar endpoint de salud
const options = {
  hostname: "localhost",
  port: 5001,
  path: "/api/health",
  method: "GET",
};

const req = http.request(options, (res) => {
  console.log(`✅ Estado: ${res.statusCode}`);

  let data = "";
  res.on("data", (chunk) => {
    data += chunk;
  });

  res.on("end", () => {
    console.log("📊 Respuesta:", JSON.parse(data));
  });
});

req.on("error", (error) => {
  console.error("❌ Error:", error.message);
});

req.end();
