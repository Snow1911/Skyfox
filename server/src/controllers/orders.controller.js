import {
  findProductsByIds,
  createOrderWithItems,
  listOrders as repoList,
  updateOrderStatus as repoUpdateStatus,
  recentPublicOrders as repoRecentPublic,
  getActiveCoupon,
} from "../db/orders.repo.js";
import { HttpError } from "../middleware/error.middleware.js";

const REQUIRED_CUSTOMER_FIELDS = [
  "name", "idNumber", "whatsapp", "email", "department", "city", "address", "paymentMethod",
];

// Sanitiza strings de entrada eliminando caracteres de control y normalizando
function sanitizeStr(value) {
  return String(value ?? "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "") // Caracteres de control
    .replace(/[<>"'\\]/g, "") // Caracteres potencialmente peligrosos
    .trim();
}

// Crea un pedido. Deliberadamente NO confía en los precios que manda el
// cliente: recalcula todo a partir de lo que hay en la base de datos, para
// que nadie pueda manipular el total editando el request desde DevTools.
export async function createOrder(req, res, next) {
  try {
    const { customer: rawCustomer, items, couponCode } = req.body;

    if (!rawCustomer || typeof rawCustomer !== "object") {
      throw new HttpError(400, "Faltan los datos del cliente.");
    }

    // Sanitizar todos los campos del cliente
    const customer = {};
    for (const field of REQUIRED_CUSTOMER_FIELDS) {
      customer[field] = sanitizeStr(rawCustomer[field] || "");
      if (!customer[field]) throw new HttpError(400, `Falta el campo "${field}" del cliente.`);
    }

    // Validar formato de email
    if (!customer.email.includes("@") || customer.email.length > 254) {
      throw new HttpError(400, "Correo electrónico inválido.");
    }

    if (!Array.isArray(items) || items.length === 0) {
      throw new HttpError(400, "El pedido no tiene productos.");
    }

    // Validar que items no tengan más de 99 unidades del mismo producto
    for (const it of items) {
      const qty = Number(it.quantity) || 1;
      if (qty < 1 || qty > 99) {
        throw new HttpError(400, "Cantidad de productos inválida (mín. 1, máx. 99).");
      }
    }

    const productIds = items.map((it) => Number(it.productId));
    const products = await findProductsByIds(productIds);
    const productMap = new Map(products.map((p) => [p.id, p]));

    let subtotal = 0;
    const orderItemsData = [];
    for (const it of items) {
      const product = productMap.get(Number(it.productId));
      if (!product) throw new HttpError(400, `Producto ${it.productId} no existe o fue eliminado.`);
      const quantity = Math.max(1, Number(it.quantity) || 1);
      subtotal += product.price * quantity;
      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity,
      });
    }

    let discountPct = 0;
    if (couponCode) {
      const coupon = await getActiveCoupon();
      if (coupon && coupon.active && coupon.code === couponCode.toUpperCase()) {
        discountPct = coupon.percent;
      }
    }
    const discountAmount = Math.round((subtotal * discountPct) / 100);
    const total = subtotal - discountAmount;

    const order = await createOrderWithItems(
      {
        customerName: customer.name,
        idNumber: customer.idNumber,
        whatsapp: customer.whatsapp,
        email: customer.email,
        department: customer.department,
        city: customer.city,
        address: customer.address,
        paymentMethod: customer.paymentMethod,
        subtotal,
        discountPct,
        discountAmount,
        total,
      },
      orderItemsData
    );

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
}

export async function listOrders(req, res, next) {
  try {
    res.json(await repoList());
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const allowed = ["pendiente", "confirmado", "enviado", "cancelado"];
    if (!allowed.includes(status)) {
      throw new HttpError(400, `Estado inválido. Usa uno de: ${allowed.join(", ")}`);
    }
    res.json(await repoUpdateStatus(id, status));
  } catch (err) {
    next(err);
  }
}

// Feed público y anonimizado para la notificación de "prueba social".
// A diferencia de la versión anterior, esto usa pedidos REALES: solo
// nombre + inicial, ciudad y tiempo relativo. Nada se inventa.
export async function recentPublicOrders(req, res, next) {
  try {
    const orders = await repoRecentPublic();
    const anonymized = orders.map((o) => {
      const parts = o.customerName.trim().split(/\s+/);
      const first = parts[0] || "Cliente";
      const lastInitial = parts[1] ? `${parts[1][0]}.` : "";
      return {
        displayName: [first, lastInitial].filter(Boolean).join(" "),
        city: o.city,
        createdAt: o.createdAt,
      };
    });
    res.json(anonymized);
  } catch (err) {
    next(err);
  }
}
