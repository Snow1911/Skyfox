import { sql } from "./connection.js";

export async function findAdminByUsername(username) {
  const { rows } = await sql`SELECT * FROM "AdminUser" WHERE username = ${username}`;
  return rows[0] ?? null;
}

export async function upsertAdmin(username, passwordHash) {
  await sql`
    INSERT INTO "AdminUser" (username, "passwordHash") VALUES (${username}, ${passwordHash})
    ON CONFLICT (username) DO UPDATE SET "passwordHash" = EXCLUDED."passwordHash"
  `;
}
