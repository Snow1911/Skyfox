import { sql } from "./connection.js";

export async function listReviews() {
  const { rows } = await sql`SELECT * FROM "Review" ORDER BY id ASC`;
  return rows;
}

export async function createReview(text, name, city) {
  const { rows } = await sql`
    INSERT INTO "Review" (text, name, city) VALUES (${text}, ${name}, ${city})
    RETURNING *
  `;
  return rows[0];
}

export async function updateReview(id, text, name, city) {
  await sql`UPDATE "Review" SET text = ${text}, name = ${name}, city = ${city} WHERE id = ${id}`;
  const { rows } = await sql`SELECT * FROM "Review" WHERE id = ${id}`;
  return rows[0];
}

export async function deleteReview(id) {
  await sql`DELETE FROM "Review" WHERE id = ${id}`;
}
