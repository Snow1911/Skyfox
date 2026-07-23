import { sql } from "./connection.js";

export async function findProductsByIds(ids) {
  if (ids.length === 0) return [];
  return await sql`SELECT * FROM "Product" WHERE id = ANY(${ids})`;
}

export async function createOrderWithItems(order, items) {
  const orderRows = await sql`
    INSERT INTO "Order"
      ("customerName", "idNumber", "whatsapp", "email",
       "department", "city", "address", "paymentMethod",
       subtotal, "discountPct", "discountAmount", total, status)
    VALUES (${order.customerName}, ${order.idNumber}, ${order.whatsapp}, ${order.email},
            ${order.department}, ${order.city}, ${order.address}, ${order.paymentMethod},
            ${order.subtotal}, ${order.discountPct}, ${order.discountAmount}, ${order.total}, 'pendiente')
    RETURNING id
  `;
  const orderId = orderRows[0].id;

  for (const item of items) {
    await sql`
      INSERT INTO "OrderItem" ("orderId", "productId", "productName", "unitPrice", quantity)
      VALUES (${orderId}, ${item.productId}, ${item.productName}, ${item.unitPrice}, ${item.quantity})
    `;
  }

  return getOrderById(orderId);
}

export async function getOrderById(id) {
  const orders = await sql`SELECT * FROM "Order" WHERE id = ${id}`;
  if (!orders[0]) return null;
  const items = await sql`SELECT * FROM "OrderItem" WHERE "orderId" = ${id}`;
  orders[0].items = items;
  return orders[0];
}

export async function listOrders() {
  const orders = await sql`SELECT * FROM "Order" ORDER BY "createdAt" DESC`;
  for (const order of orders) {
    const items = await sql`SELECT * FROM "OrderItem" WHERE "orderId" = ${order.id}`;
    order.items = items;
  }
  return orders;
}

export async function updateOrderStatus(id, status) {
  await sql`UPDATE "Order" SET status = ${status} WHERE id = ${id}`;
  return getOrderById(id);
}

export async function recentPublicOrders() {
  return await sql`
    SELECT "customerName", city, "createdAt" FROM "Order"
    WHERE status != 'cancelado'
    ORDER BY "createdAt" DESC LIMIT 15
  `;
}

export async function getActiveCoupon() {
  const rows = await sql`SELECT * FROM "Coupon" WHERE id = 1`;
  return rows[0] ?? null;
}
