import "dotenv/config";

import express from "express";
import cors from "cors";

import { connectDatabase } from "./config/database.js";

import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";

const app = express();

const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:5173"
).split(",").map(origin => origin.trim());

app.use(cors({
  origin(origin, callback) {

    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origem não permitida pelo CORS."));

  }
}));

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({
    message: "API Burger House funcionando!"
  });
});

app.use("/api/auth", authRoutes);

app.use("/api/products", productRoutes);

app.use((error, req, res, next) => {

  console.error(error);

  res.status(500).json({
    message: "Erro interno do servidor."
  });

});

const PORT = process.env.PORT || 3001;

connectDatabase()
  .then(() => {

    app.listen(PORT, "0.0.0.0", () => {

      console.log(`Servidor rodando na porta ${PORT}`);

    });

  })
  .catch(error => {

    console.error("Falha ao iniciar:", error.message);

    process.exit(1);

  });