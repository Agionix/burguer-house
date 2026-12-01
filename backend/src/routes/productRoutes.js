import { Router } from "express";
import Product from "../models/Product.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

// Listar produtos
router.get("/", async (req, res) => {

  try {

    const products = await Product.find()
      .sort({ createdAt: -1 });

    res.json(products);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Erro ao carregar produtos."
    });

  }

});

// Cadastrar produto
router.post("/", authenticateToken, async (req, res) => {

  try {

    const {
      name,
      description,
      price,
      category,
      image
    } = req.body;

    if (
      !name?.trim() ||
      !description?.trim() ||
      price === "" ||
      price === undefined ||
      !category?.trim()
    ) {
      return res.status(400).json({
        message: "Preencha todos os campos obrigatórios."
      });
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        message: "Informe um preço válido."
      });
    }

    const product = await Product.create({
      name,
      description,
      price: numericPrice,
      category,
      image: image || ""
    });

    res.status(201).json(product);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Erro ao cadastrar produto."
    });

  }

});

export default router;