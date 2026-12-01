import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authenticateToken } from "../middleware/auth.js";
import { getJwtSecret } from "../config/jwt.js";

const router = Router();

router.get("/me", authenticateToken, (req, res) => {
  res.json({
    user: {
      userId: req.user.userId,
      email: req.user.email
    }
  });
});

router.post("/login", async (req, res, next) => {

  try {

    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Informe e-mail e senha."
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "E-mail ou senha incorretos."
      });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email
      },
      getJwtSecret(),
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
      }
    );

    res.json({
      token,
      user: {
        email: user.email
      }
    });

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
      message: "Erro ao realizar login."
    });

  }

});

export default router;