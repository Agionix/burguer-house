import { Router } from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import { authenticateToken } from "../middleware/auth.js";
import { defaultMenuItems } from "../data/defaultMenu.js";

const router = Router();

const inMemoryProducts = [...defaultMenuItems];

const BASE64_IMAGE_REGEX = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;

function isValidImageInput(value) {
  if (!value) return true;
  if (value.length > 3_000_000) return false;

  if (BASE64_IMAGE_REGEX.test(value)) {
    return true;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

// Listar produtos
router.get("/", async (req, res, next) => {

  try {

    if (mongoose.connection.readyState !== 1) {
      return res.json(inMemoryProducts);
    }

    const products = await Product.find()
      .sort({ createdAt: -1 });

    res.json(products);

  } catch (error) {

    if (
      error.name === "MongooseError" ||
      error.name === "MongoNetworkError" ||
      error.message?.includes("buffering timed out") ||
      error.message?.includes("Client must be connected")
    ) {
      return res.json(inMemoryProducts);
    }

    console.error(error);

    res.status(500).json({
      message: "Erro ao carregar produtos."
    });

  }

});

// Cadastrar produto
router.post("/", authenticateToken, async (req, res, next) => {

  try {

    const {
      name,
      description,
      price,
      category,
      image
    } = req.body ?? {};

    if (
      typeof name !== "string" ||
      typeof description !== "string" ||
      typeof category !== "string" ||
      (image !== undefined && typeof image !== "string")
    ) {
      return res.status(400).json({
        message: "Dados inválidos enviados no formulário."
      });
    }

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const trimmedCategory = category.trim();
    const trimmedImage = (image || "").trim();

    if (
      !trimmedName ||
      !trimmedDescription ||
      price === "" ||
      price === undefined ||
      price === null ||
      !trimmedCategory
    ) {
      return res.status(400).json({
        message: "Preencha todos os campos obrigatórios."
      });
    }

    if (trimmedName.length > 80) {
      return res.status(400).json({
        message: "O nome do produto deve ter no máximo 80 caracteres."
      });
    }

    if (trimmedDescription.length > 300) {
      return res.status(400).json({
        message: "A descrição deve ter no máximo 300 caracteres."
      });
    }

    if (trimmedCategory.length > 50) {
      return res.status(400).json({
        message: "A categoria deve ter no máximo 50 caracteres."
      });
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        message: "Informe um preço válido."
      });
    }

    if (!isValidImageInput(trimmedImage)) {
      return res.status(400).json({
        message: "Informe uma URL http(s) ou imagem Base64 válida."
      });
    }

    if (mongoose.connection.readyState !== 1) {
      const created = {
        _id: `menu-${Date.now()}`,
        name: trimmedName,
        description: trimmedDescription,
        price: numericPrice,
        category: trimmedCategory,
        image: trimmedImage,
        createdAt: new Date().toISOString()
      };
      inMemoryProducts.unshift(created);
      return res.status(201).json(created);
    }

    const product = await Product.create({
      name: trimmedName,
      description: trimmedDescription,
      price: numericPrice,
      category: trimmedCategory,
      image: trimmedImage
    });

    res.status(201).json(product);

  } catch (error) {

    if (
      error.name === "MongooseError" ||
      error.name === "MongoNetworkError" ||
      error.message?.includes("buffering timed out") ||
      error.message?.includes("Client must be connected")
    ) {
      return next(error);
    }

    console.error(error);

    res.status(500).json({
      message: "Erro ao cadastrar produto."
    });

  }

});

export default router;