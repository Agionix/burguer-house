import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Product from "../models/Product.js";
import { defaultMenuItems } from "../data/defaultMenu.js";

mongoose.set("bufferCommands", false);

async function ensureDefaultAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    return;
  }

  const email = ADMIN_EMAIL.toLowerCase().trim();
  const existing = await User.findOne({ email });

  if (!existing) {
    const password = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await User.create({ email, password });
    console.log("Administrador padrão criado a partir das variáveis de ambiente.");
  }
}

async function ensureDefaultMenu() {
  const count = await Product.countDocuments();
  if (count === 0) {
    const itemsToInsert = defaultMenuItems.map(({ _id, ...item }) => item);
    await Product.insertMany(itemsToInsert);
    console.log("Cardápio inicial cadastrado no MongoDB.");
  }
}

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn("MONGODB_URI não configurada — executando com cardápio padrão em memória.");
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log("MongoDB conectado com sucesso!");
    await ensureDefaultAdmin().catch(err =>
      console.warn("Não foi possível verificar administrador padrão:", err.message)
    );
    await ensureDefaultMenu().catch(err =>
      console.warn("Não foi possível popular cardápio inicial:", err.message)
    );
    return true;
  } catch (err) {
    console.warn("MongoDB não conectado — executando com cardápio padrão em memória:", err.message);
    return false;
  }
}