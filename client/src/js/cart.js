// El carrito vive en localStorage (por navegador), no en la base de datos.
// Es una decisión intencional, no un descuido: es información de la sesión
// de compra, no del catálogo. El backend, al recibir el checkout, vuelve a
// calcular precios desde la base de datos por productId — nunca confía en
// lo que hay guardado aquí (ver server/src/controllers/orders.controller.js).

import { state, saveCart } from "./state.js";
import { money, phSvg } from "./utils.js";
import { registerAction } from "./actions.js";
import { api } from "./api.js";
import { escapeHtml } from "./utils.js";

export function openCart() {
  document.getElementById("cartPanel").classList.add("open");
  document.getElementById("cartOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
export function closeCart() {
  document.getElementById("cartPanel").classList.remove("open");
  document.getElementById("cartOverlay").classList.remove("open");
  document.body.style.overflow = "";
}

function bumpCartIcon() {
  const c = document.getElementById("cartCount");
  c.classList.remove("bump");
  void c.offsetWidth;
  c.classList.add("bump");
}

// Valida que el producto tenga datos completos antes de añadirlo al carrito.
// Previene errores si el producto llega con datos corruptos o incompletos.
function validateProductForCart(product) {
  if (!product || typeof product !== "object") {
    throw new Error("Producto inválido");
  }
  if (!product.id || typeof product.id !== "number") {
    throw new Error("ID de producto inválido");
  }
  if (!product.name || typeof product.name !== "string" || product.name.length > 200) {
    throw new Error("Nombre de producto inválido");
  }
  const price = Number(product.price);
  if (isNaN(price) || price <= 0 || price > 999999999) {
    throw new Error("Precio de producto inválido");
  }
  return true;
}

export function addToCart(product, silent) {
  try {
    validateProductForCart(product);
  } catch (err) {
    console.error("Error al añadir al carrito:", err.message);
    alert("No se pudo añadir el producto. Intenta de nuevo.");
    return;
  }

  const existing = state.cart.find((x) => x.productId === product.id);
  if (existing) {
    // Prevenir cantidad excesiva (máx. 99 unidades del mismo producto)
    if (existing.qty >= 99) {
      alert("No puedes agregar más de 99 unidades del mismo producto.");
      return;
    }
    existing.qty++;
  } else {
    // Validar que la URL de imagen sea segura (solo http/https)
    let imgUrl = product.images?.[0]?.url || null;
    if (imgUrl && !imgUrl.startsWith("http://") && !imgUrl.startsWith("https://") && !imgUrl.startsWith("/")) {
      imgUrl = null; // No usar URLs inseguras
    }
    state.cart.push({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      img: imgUrl,
      qty: 1,
    });
  }
  saveCart();
  renderCart();
  bumpCartIcon();
  if (!silent) openCart();
}

function actualizarTotales() {
  const sub = state.cart.reduce((s, x) => s + x.price * x.qty, 0);
  const desc = Math.round((sub * state.cuponAplicadoPct) / 100);
  document.getElementById("subtotal").textContent = money(sub);
  const descLine = document.getElementById("descLine");
  if (desc > 0) {
    descLine.style.display = "flex";
    document.getElementById("descMonto").textContent = "-" + money(desc);
  } else {
    descLine.style.display = "none";
  }
  document.getElementById("cartTotal").textContent = money(sub - desc);
}

export function renderCart() {
  const cont = document.getElementById("cartItems");
  const foot = document.getElementById("cartFoot");
  document.getElementById("cartCount").textContent = state.cart.reduce((s, x) => s + x.qty, 0);

  if (!state.cart.length) {
    cont.innerHTML = `<div class="cart-empty"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.6 13h11l2.6-9H6"/></svg><p>Tu carrito está vacío</p></div>`;
    foot.style.display = "none";
    return;
  }
  foot.style.display = "block";
  cont.innerHTML = state.cart
    .map(
      (x, i) => `<div class="ci">
        <div class="ci-img">${x.img ? `<img src="${x.img}" loading="lazy" width="70" height="70" decoding="async" />` : phSvg}</div>
        <div class="ci-info">
          <h4>${escapeHtml(x.name)}</h4>
          <div class="p">${money(x.price)}</div>
          <div class="qty">
            <button data-action="cartQty" data-arg="${i}:-1">−</button>
            <span>${x.qty}</span>
            <button data-action="cartQty" data-arg="${i}:1">+</button>
          </div>
          <button class="rm" data-action="cartRemove" data-arg="${i}">Eliminar</button>
        </div>
      </div>`
    )
    .join("");
  actualizarTotales();
}

export function initCart() {
  registerAction("openCart", openCart);
  registerAction("closeCart", closeCart);
  registerAction("cartQty", ({ arg }) => {
    const [i, d] = arg.split(":").map(Number);
    state.cart[i].qty += d;
    if (state.cart[i].qty < 1) state.cart.splice(i, 1);
    saveCart();
    renderCart();
  });
  registerAction("cartRemove", ({ arg }) => {
    state.cart.splice(Number(arg), 1);
    saveCart();
    renderCart();
  });
  registerAction("applyCouponClick", async () => {
    const input = document.getElementById("cuponInput");
    const code = input.value.trim().toUpperCase();
    try {
      const result = await api.post("/api/coupon/apply", { code });
      state.cuponAplicadoPct = result.valid ? result.percent : 0;
      actualizarTotales();
      alert(result.valid ? `✅ Cupón aplicado: ${result.percent}%` : "❌ Cupón inválido");
    } catch {
      alert("No pudimos validar el cupón. Intenta de nuevo.");
    }
  });
  registerAction("copyCoupon", async ({ el }) => {
    const code = state.coupon.code;
    try {
      // navigator.clipboard es el estándar moderno pero falla en iOS Safari
      // si no se llama dentro de un gesto de usuario, o en contextos HTTP
      // (no HTTPS). Fallback a execCommand como respaldo.
      await navigator.clipboard.writeText(code);
    } catch {
      // Fallback para iOS Safari y navegadores antiguos
      const textarea = document.createElement("textarea");
      textarea.value = code;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
      } catch {}
      document.body.removeChild(textarea);
    }
    alert(`✅ Código ${code} copiado.`);
  });

  renderCart();
}
