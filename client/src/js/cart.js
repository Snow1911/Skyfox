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

export function addToCart(product, silent) {
  const existing = state.cart.find((x) => x.productId === product.id);
  if (existing) existing.qty++;
  else {
    state.cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      img: product.images?.[0]?.url || null,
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
        <div class="ci-img">${x.img ? `<img src="${x.img}">` : phSvg}</div>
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
  registerAction("copyCoupon", async () => {
    await navigator.clipboard.writeText(state.coupon.code);
    alert(`✅ Código ${state.coupon.code} copiado.`);
  });

  renderCart();
}
