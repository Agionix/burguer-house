import crypto from "crypto";

let fallbackSecret = null;

export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET.trim();
  }

  if (!fallbackSecret) {
    fallbackSecret = crypto.randomBytes(32).toString("hex");
    console.warn(
      "JWT_SECRET não configurado — usando chave temporária em memória para esta execução."
    );
  }

  return fallbackSecret;
}
