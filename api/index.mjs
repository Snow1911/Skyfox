// Archivo de entrada para Vercel Serverless Functions.
// La extensión .mjs fuerza ESM en cualquier contexto (no depende del package.json).
// Vercel detecta api/index.mjs y lo sirve como ruta /api/*

import { app } from "../server/src/app.js";

export default app;
