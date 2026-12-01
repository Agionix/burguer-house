import "dotenv/config";
import bcrypt from "bcryptjs";

import { connectDatabase } from "../config/database.js";
import User from "../models/User.js";

async function createAdmin() {

  try {

    const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Configure o e-mail e a senha no .env.");
    }

    if (ADMIN_PASSWORD.length < 8) {
      throw new Error("A senha precisa ter pelo menos 8 caracteres.");
    }

    await connectDatabase();

    const email = ADMIN_EMAIL.toLowerCase().trim();

    const existing = await User.findOne({ email });

    if (existing) {

      console.log("Administrador já existe.");

    } else {

      const password = await bcrypt.hash(
        ADMIN_PASSWORD,
        12
      );

      await User.create({
        email,
        password
      });

      console.log("Administrador criado com sucesso!");

    }

    process.exit(0);

  } catch (error) {

    console.error("Erro:", error.message);

    process.exit(1);

  }

}

createAdmin();