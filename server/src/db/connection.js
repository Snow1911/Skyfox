// Conexión a PostgreSQL vía @vercel/postgres.
// Se conecta a Supabase PostgreSQL usando la variable de entorno POSTGRES_URL.
// En localhost usa server/.env; en Vercel se configura desde el dashboard.

import { sql } from "@vercel/postgres";

export { sql };
export default sql;
