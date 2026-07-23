import { sql } from "./connection.js";

export async function listProducts(categoryName) {
  let rows;
  if (categoryName && categoryName !== "todos") {
    const result = await sql`
      SELECT p.*, c.name AS "categoryName"
      FROM "Product" p JOIN "Category" c ON c.id = p."categoryId"
      WHERE c.name = ${categoryName}
      ORDER BY p.id ASC
    `;
    rows = result.rows;
  } else {
    const result = await sql`
      SELECT p.*, c.name AS "categoryName"
      FROM "Product" p JOIN "Category" c ON c.id = p."categoryId"
      ORDER BY p.id ASC
    `;
    rows = result.rows;
  }
  return attachImages(rows);
}

async function attachImages(products) {
  if (products.length === 0) return products;
  const ids = products.map((p) => p.id);
  const { rows: images } = await sql`
    SELECT * FROM "ProductImage" WHERE "productId" = ANY(${ids}) ORDER BY "order" ASC
  `;
  const byProduct = new Map();
  for (const img of images) {
    if (!byProduct.has(img.productId)) byProduct.set(img.productId, []);
    byProduct.get(img.productId).push(img);
  }
  for (const p of products) p.images = byProduct.get(p.id) || [];
  return products;
}

export async function findProductById(id) {
  const { rows } = await sql`
    SELECT p.*, c.name AS "categoryName"
    FROM "Product" p JOIN "Category" c ON c.id = p."categoryId"
    WHERE p.id = ${id}
  `;
  if (!rows[0]) return null;
  const { rows: images } = await sql`
    SELECT * FROM "ProductImage" WHERE "productId" = ${id} ORDER BY "order" ASC
  `;
  rows[0].images = images;
  return rows[0];
}

export async function createProduct(data) {
  const { rows } = await sql`
    INSERT INTO "Product"
      (name, description, "longDescription", price, "oldPrice", badge, limited,
       colors, sizes, specs, "categoryId", "updatedAt")
    VALUES (${data.name}, ${data.description}, ${data.longDescription}, ${data.price},
            ${data.oldPrice}, ${data.badge}, ${data.limited},
            ${data.colors}, ${data.sizes}, ${data.specs}, ${data.categoryId}, CURRENT_TIMESTAMP)
    RETURNING id
  `;
  const id = rows[0].id;
  let order = 0;
  for (const url of data.imageUrls || []) {
    await sql`
      INSERT INTO "ProductImage" (url, "order", "productId") VALUES (${url}, ${order++}, ${id})
    `;
  }
  return findProductById(id);
}

export async function updateProduct(id, data) {
  await sql`
    UPDATE "Product" SET
      name = ${data.name},
      description = ${data.description},
      "longDescription" = ${data.longDescription},
      price = ${data.price},
      "oldPrice" = ${data.oldPrice},
      badge = ${data.badge},
      limited = ${data.limited},
      colors = ${data.colors},
      sizes = ${data.sizes},
      specs = ${data.specs},
      "categoryId" = ${data.categoryId},
      "updatedAt" = CURRENT_TIMESTAMP
    WHERE id = ${id}
  `;

  if (data.removeImageIds?.length) {
    for (const imgId of data.removeImageIds) {
      await sql`DELETE FROM "ProductImage" WHERE id = ${imgId}`;
    }
  }

  if (data.newImageUrls?.length) {
    const { rows: count } = await sql`
      SELECT COUNT(*)::int AS n FROM "ProductImage" WHERE "productId" = ${id}
    `;
    let order = count[0].n;
    for (const url of data.newImageUrls) {
      await sql`
        INSERT INTO "ProductImage" (url, "order", "productId") VALUES (${url}, ${order++}, ${id})
      `;
    }
  }

  return findProductById(id);
}

export async function deleteProduct(id) {
  const { rows: images } = await sql`SELECT * FROM "ProductImage" WHERE "productId" = ${id}`;
  // ON DELETE CASCADE se lleva las imágenes en la BD
  await sql`DELETE FROM "Product" WHERE id = ${id}`;
  return images;
}

export async function getImagesByIds(ids) {
  if (ids.length === 0) return [];
  const { rows } = await sql`SELECT * FROM "ProductImage" WHERE id = ANY(${ids})`;
  return rows;
}
