import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { findAdminByUsername } from "../db/admin.repo.js";
import { env } from "../config/env.js";
import { HttpError } from "../middleware/error.middleware.js";

export async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      throw new HttpError(400, "Usuario y contraseña son obligatorios.");
    }

    const admin = await findAdminByUsername(username);
    // Comparamos igual aunque no exista el usuario (con un hash dummy) para
    // no revelar por tiempo de respuesta si el usuario existe o no.
    const validHash = admin?.passwordHash ?? "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidin";
    const ok = await bcrypt.compare(password, validHash);

    if (!admin || !ok) {
      throw new HttpError(401, "Usuario o contraseña incorrectos.");
    }

    const token = jwt.sign({ sub: admin.id, username: admin.username }, env.jwtSecret, {
      expiresIn: "8h",
    });

    res.json({ token, username: admin.username });
  } catch (err) {
    next(err);
  }
}
