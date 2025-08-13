const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const uploadRoutes = require("./routes/upload");
const ocrRoutes = require("./routes/ocr");
const ocrEnhancedRoutes = require("./routes/ocrEnhanced");
const commercialRoutes = require("./routes/commercial");

const app = express();
const PORT = process.env.PORT || 5002;

// Configuración de Swagger
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "PRISMA Commercial OCR API",
      version: "1.0.0",
      description:
        "API comercial para procesamiento OCR de facturas de servicios públicos",
      contact: {
        name: "PRISMA Support",
        email: "soporte@prisma.com.ar",
      },
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: "Servidor de desarrollo",
      },
    ],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: "apiKey",
          in: "header",
          name: "X-API-Key",
          description: "API Key para autenticación. Usar: PRISMA_DEMO_2025",
        },
      },
    },
  },
  apis: ["./routes/commercial.js"], // archivos que contienen definiciones de swagger
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Trust proxy para desarrollo local
if (process.env.NODE_ENV !== "production") {
  app.set("trust proxy", 1);
}

// Middleware de seguridad
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // límite de 100 requests por IP por ventana
  message:
    "Demasiadas solicitudes desde esta IP, intenta nuevamente en 15 minutos.",
});

app.use(limiter);

// CORS
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production"
        ? "https://tu-dominio.com"
        : "http://localhost:3000",
    credentials: true,
  })
);

// Logging
app.use(morgan("combined"));

// Body parsing
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Swagger UI
app.use(
  "/api/commercial/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customCss: `
    .swagger-ui .topbar { display: none; }
    .swagger-ui .info .title { color: #1f2937; }
  `,
    customSiteTitle: "PRISMA Commercial OCR API",
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
    },
  })
);

// Swagger JSON endpoint
app.get("/api/commercial/swagger.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});

// Rutas
app.use("/api/upload", uploadRoutes);
app.use("/api/ocr", ocrRoutes);
app.use("/api/ocr-enhanced", ocrEnhancedRoutes);
app.use("/api/commercial", commercialRoutes);

// Ruta de salud del servidor
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Serve static files from client build (production)
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../client/build")));

  // Handle React routing
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../client/build", "index.html"));
  });
}

// Manejo de errores
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).json({
    error: "Error interno del servidor",
    message:
      process.env.NODE_ENV === "development" ? err.message : "Algo salió mal",
  });
});

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
  console.log(`📊 Ambiente: ${process.env.NODE_ENV || "development"}`);
});

module.exports = app;
