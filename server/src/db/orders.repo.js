import { sql } from "./connection.js";

export async function findProductsByIds(ids) {
  if (ids.length === 0) return [];
  const { rows } = await sql`SELECT * FROM "Product" WHERE id = ANY(${ids})`;
  return rows;
}

export async function createOrderWithItems(order, items) {
  const { rows: orderRows } = await sql`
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
  const { rows: orders } = await sql`SELECT * FROM "Order" WHERE id = ${id}`;
  if (!orders[0]) return null;
  const { rows: items } = await sql`SELECT * FROM "OrderItem" WHERE "orderId" = ${id}`;
  orders[0].items = items;
  return orders[0];
}

export async function listOrders() {
  const { rows: orders } = await sql`SELECT * FROM "Order" ORDER BY "createdAt" DESC`;
  for (const order of orders) {
    const { rows: items } = await sql`SELECT * FROM "OrderItem" WHERE "orderId" = ${order.id}`;
    order.items = items;
  }
  return orders;
}

export async function updateOrderStatus(id, status) {
  await sql`UPDATE "Order" SET status = ${status} WHERE id = ${id}`;
  return getOrderById(id);
}

export async function recentPublicOrders() {
  const { rows } = await sql`
    SELECT "customerName", city, "createdAt" FROM "Order"
    WHERE status != 'cancelado'
    ORDER BY "createdAt" DESC LIMIT 15
  `;
  return rows;
}

export async function getActiveCoupon() {
  const { rows } = await sql`SELECT * FROM "Coupon" WHERE id = 1`;
  return rows[0] ?? null;
}
