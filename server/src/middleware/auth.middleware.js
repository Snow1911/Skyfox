import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

// Protege rutas de administración. El cliente debe enviar:
//   Authorization: Bearer <token>
// El token se emite en POST /api/auth/login tras validar usuario+contraseña
// contra el hash guardado en la base de datos (ver auth.controller.js).
export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "No autenticado. Falta el token de sesión." });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.admin = payload;
    next();
  } catch {
    return res.status(401).json({ error: "Sesión inválida o expirada. Inicia sesión de nuevo." });
  }
}
