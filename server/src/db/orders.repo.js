import { supabase } from "./connection.js";

export async function findProductsByIds(ids) {
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from("Product")
    .select("*")
    .in("id", ids);
  if (error) throw error;
  return data || [];
}

export async function createOrderWithItems(order, items) {
  const { data: orderData, error: orderErr } = await supabase
    .from("Order")
    .insert({
      customerName: order.customerName,
      idNumber: order.idNumber,
      whatsapp: order.whatsapp,
      email: order.email,
      department: order.department,
      city: order.city,
      address: order.address,
      paymentMethod: order.paymentMethod,
      subtotal: order.subtotal,
      discountPct: order.discountPct,
      discountAmount: order.discountAmount,
      total: order.total,
      status: "pendiente",
    })
    .select();
  if (orderErr) throw orderErr;

  const orderId = orderData[0].id;

  for (const item of items) {
    const { error: itemErr } = await supabase.from("OrderItem").insert({
      orderId,
      productId: item.productId,
      productName: item.productName,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
    });
    if (itemErr) throw itemErr;
  }

  return getOrderById(orderId);
}

export async function getOrderById(id) {
  const { data: orders, error } = await supabase
    .from("Order")
    .select("*")
    .eq("id", id)
    .limit(1);
  if (error) throw error;
  if (!orders?.[0]) return null;

  const { data: items } = await supabase
    .from("OrderItem")
    .select("*")
    .eq("orderId", id);
  orders[0].items = items || [];
  return orders[0];
}

export async function listOrders() {
  const { data: orders, error } = await supabase
    .from("Order")
    .select("*")
    .order("createdAt", { ascending: false });
  if (error) throw error;

  for (const order of orders || []) {
    const { data: items } = await supabase
      .from("OrderItem")
      .select("*")
      .eq("orderId", order.id);
    order.items = items || [];
  }
  return orders || [];
}

export async function updateOrderStatus(id, status) {
  const { error } = await supabase
    .from("Order")
    .update({ status })
    .eq("id", id);
  if (error) throw error;
  return getOrderById(id);
}

export async function recentPublicOrders() {
  const { data, error } = await supabase
    .from("Order")
    .select("customerName, city, createdAt")
    .neq("status", "cancelado")
    .order("createdAt", { ascending: false })
    .limit(15);
  if (error) throw error;
  return data || [];
}

export async function getActiveCoupon() {
  const { data, error } = await supabase
    .from("Coupon")
    .select("*")
    .eq("id", 1)
    .limit(1);
  if (error) throw error;
  return data[0] ?? null;
}
