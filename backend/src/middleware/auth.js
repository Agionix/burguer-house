import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/jwt.js";

export function authenticateToken(req, res, next) {

  const authorization = req.headers.authorization;

  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : null;

  if (!token) {
    return res.status(401).json({
      message: "Faça login para continuar."
    });
  }

  try {

    req.user = jwt.verify(
      token,
      getJwtSecret()
    );

    next();

  } catch {

    return res.status(401).json({
      message: "Sessão inválida ou expirada."
    });

  }
}