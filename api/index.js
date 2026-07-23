// Archivo de entrada para Vercel Serverless Functions.
// Vercel detecta api/index.js y lo sirve como ruta /api/*
// La app Express se exporta como handler serverless.

import { app } from "../server/src/app.js";

export default app;
