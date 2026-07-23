// Archivo de entrada para Vercel Serverless Functions.
// Vercel detecta api/index.js y lo sirve como ruta /api/*
// El root package.json tiene "type": "module" para ESM.

import { app } from "../server/src/app.js";

export default app;
