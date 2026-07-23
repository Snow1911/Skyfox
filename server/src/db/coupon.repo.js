import { sql } from "./connection.js";

export async function getCoupon() {
  const { rows } = await sql`SELECT * FROM "Coupon" WHERE id = 1`;
  return rows[0] ?? null;
}

export async function upsertCoupon(code, percent, active) {
  const { rows } = await sql`
    INSERT INTO "Coupon" (id, code, percent, active) VALUES (1, ${code}, ${percent}, ${active})
    ON CONFLICT (id) DO UPDATE SET code = EXCLUDED.code, percent = EXCLUDED.percent, active = EXCLUDED.active
    RETURNING *
  `;
  return rows[0];
}
