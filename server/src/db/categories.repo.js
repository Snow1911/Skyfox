import { sql } from "./connection.js";

export async function listCategories() {
  const { rows } = await sql`SELECT * FROM "Category" ORDER BY id ASC`;
  return rows;
}

export async function findCategoryByName(name) {
  const { rows } = await sql`SELECT * FROM "Category" WHERE name = ${name}`;
  return rows[0] ?? null;
}

export async function createCategory(name) {
  const { rows } = await sql`INSERT INTO "Category" (name) VALUES (${name}) RETURNING *`;
  return rows[0];
}

export async function upsertCategory(name) {
  const { rows } = await sql`
    INSERT INTO "Category" (name) VALUES (${name})
    ON CONFLICT (name) DO NOTHING
    RETURNING *
  `;
  return rows[0] ?? (await findCategoryByName(name));
}

export async function countProductsInCategory(categoryId) {
  const { rows } = await sql`SELECT COUNT(*)::int AS n FROM "Product" WHERE "categoryId" = ${categoryId}`;
  return rows[0].n;
}

export async function deleteCategoryById(id) {
  await sql`DELETE FROM "Category" WHERE id = ${id}`;
}
