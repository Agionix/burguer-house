import "dotenv/config";

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";

import { connectDatabase } from "./config/database.js";

import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistPath = path.resolve(__dirname, "../../frontend/dist");
const frontendIndexPath = path.join(frontendDistPath, "index.html");

const app = express();

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map(origin => origin.trim()).filter(Boolean)
  : [];

app.use((req, res, next) => {
  const requestHost = req.get("x-forwarded-host") || req.get("host");

  return cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      try {
        const parsed = new URL(origin);
        if (
          parsed.host === requestHost ||
          parsed.hostname === "localhost" ||
          parsed.hostname === "127.0.0.1" ||
          parsed.hostname.endsWith(".run.app")
        ) {
          return callback(null, true);
        }
      } catch {
        // Invalid origin URL
      }

      return callback(new Error("Origem não permitida pelo CORS."));
    }
  })(req, res, next);
});

app.use(express.json({ limit: "5mb" }));

app.get("/api", (req, res) => {
  res.json({
    message: "API Burger House funcionando!"
  });
});

app.use("/api/auth", authRoutes);

app.use("/api/products", productRoutes);

app.use("/api/*", (req, res) => {
  res.status(404).json({
    message: "Rota da API não encontrada."
  });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.too.large") {
    return res.status(413).json({
      message: "O tamanho dos dados enviados excede o limite permitido."
    });
  }

  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      message: "Formato de requisição inválido."
    });
  }

  if (
    err.name === "MongooseError" ||
    err.name === "MongoNetworkError" ||
    err.message?.includes("buffering timed out") ||
    err.message?.includes("Client must be connected")
  ) {
    console.warn("[AI Studio] Database offline — returning mock empty response");
    const cleanPath = req.originalUrl.split("?")[0];
    if (req.method === "GET") {
      return res.json(cleanPath.endsWith("s") || cleanPath.endsWith("s/") ? [] : {});
    }
    return res.status(503).json({
      error: "Service temporarily unavailable (database offline)",
      message: "Serviço temporariamente indisponível (banco de dados offline)."
    });
  }

  console.error(err);

  res.status(500).json({
    message: "Erro interno do servidor."
  });
});

if (fs.existsSync(frontendIndexPath)) {
  app.use(express.static(frontendDistPath));

  app.get("*", (req, res) => {
    res.sendFile(frontendIndexPath);
  });
} else {
  app.get("/", (req, res) => {
    res.json({
      message: "API Burger House funcionando!"
    });
  });
}

const isExternalPaaS = Boolean(
  process.env.RAILWAY_ENVIRONMENT ||
  process.env.RAILWAY_PROJECT_ID ||
  process.env.RENDER
);
const PORT = isExternalPaaS ? (process.env.PORT || 3000) : 3000;

connectDatabase().finally(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
});