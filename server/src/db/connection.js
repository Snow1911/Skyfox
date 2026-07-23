// Conexión a PostgreSQL vía postgres.js (cliente PostgreSQL universal).
// Funciona con Supabase, Vercel, localhost, etc.
// Lee la URL de conexión de la variable de entorno POSTGRES_URL.

import postgres from "postgres";

const connectionString = process.env.POSTGRES_URL;
if (!connectionString) {
  throw new Error(
    "Falta POSTGRES_URL en las variables de entorno. Revisa server/.env"
  );
}

const sql = postgres(connectionString);

export { sql };
export default sql;
