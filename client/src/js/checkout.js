import { state, saveCart } from "./state.js";
import { money } from "./utils.js";
import { registerAction } from "./actions.js";
import { closeCart, renderCart } from "./cart.js";
import { openModalGeneric, closeModalGeneric } from "./productModal.js";
import { api } from "./api.js";

function buildCheckoutForm() {
  const sub = state.cart.reduce((s, x) => s + x.price * x.qty, 0);
  const desc = Math.round((sub * state.cuponAplicadoPct) / 100);
  const total = sub - desc;

  const items = state.cart
    .map((x) => `<div class="r"><span>${x.qty}× ${x.name}</span><span>${money(x.price * x.qty)}</span></div>`)
    .join("");
  const descRow = desc > 0
    ? `<div class="r" style="color:#34c759;"><span>Descuento (${state.cuponAplicadoPct}%)</span><span>-${money(desc)}</span></div>`
    : "";

  document.getElementById("modalBox").innerHTML = `
    <div class="head"><h3>Finaliza tu compra</h3><p class="prod">${state.cart.reduce((s, x) => s + x.qty, 0)} producto(s)</p></div>
    <button class="closeX" data-action="closeModal" data-arg="modal">×</button>
    <form id="checkoutForm">
      <div class="field"><input type="text" name="name" required><label>Nombre completo</label></div>
      <div class="row">
        <div class="field"><input type="text" name="idNumber" required><label>Cédula</label></div>
        <div class="field"><input type="tel" name="whatsapp" required><label>WhatsApp</label></div>
      </div>
      <div class="field"><input type="email" name="email" required><label>Correo</label></div>
      <div class="row">
        <div class="field">
          <select name="department" required>
            <option value="" selected disabled hidden></option>
            <option>Antioquia</option><option>Atlántico</option><option>Bogotá D.C.</option>
            <option>Cundinamarca</option><option>Santander</option><option>Valle del Cauca</option><option>Otro</option>
          </select>
          <label>Departamento</label>
        </div>
        <div class="field"><input type="text" name="city" required><label>Ciudad</label></div>
      </div>
      <div class="field"><input type="text" name="address" required><label>Dirección</label></div>
      <div class="field">
        <select name="paymentMethod" required>
          <option value="" selected disabled hidden></option>
          <option>Tarjeta crédito/débito</option><option>PSE</option><option>Contra entrega</option><option>Nequi/Daviplata</option>
        </select>
        <label>Método de pago</label>
      </div>
      <div class="resumen">${items}${descRow}<div class="r total"><span>Total</span><span>${money(total)}</span></div></div>
      <p class="secure">🔒 Compra segura · Envío 3-4 días · Garantía 2 meses</p>
      <div id="checkoutError" class="err" style="display:none;"></div>
      <button type="submit" class="submit">Confirmar pedido</button>
    </form>`;
  openModalGeneric("modal");

  document.getElementById("checkoutForm").addEventListener("submit", onSubmitCheckout);
}

// Sanitiza un string eliminando caracteres potencialmente peligrosos.
// No es tan agresivo como escapeHtml (que escapa para HTML), sino que
// elimina caracteres de control y normaliza espacios.
function sanitizeText(value) {
  return String(value ?? "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "") // Caracteres de control
    .trim();
}

// Valida que los datos del cliente sean completos y seguros antes de enviar
function validateCustomerData(data) {
  const errors = [];
  if (!data.name || data.name.length < 2) errors.push("Nombre completo es obligatorio (mín. 2 caracteres)");
  if (!data.idNumber || data.idNumber.length < 4) errors.push("Cédula es obligatoria");
  if (!data.whatsapp || data.whatsapp.length < 8) errors.push("WhatsApp es obligatorio");
  if (!data.email || !data.email.includes("@")) errors.push("Correo electrónico inválido");
  if (!data.department) errors.push("Departamento es obligatorio");
  if (!data.city || data.city.length < 2) errors.push("Ciudad es obligatoria");
  if (!data.address || data.address.length < 5) errors.push("Dirección es obligatoria (mín. 5 caracteres)");
  if (!data.paymentMethod) errors.push("Método de pago es obligatorio");

  // Validar que no haya caracteres sospechosos de inyección
  const dangerous = /[<>{}\[\]()=;\\]/;
  if (dangerous.test(data.name) || dangerous.test(data.address) || dangerous.test(data.city)) {
    errors.push("Los campos contienen caracteres no permitidos");
  }

  return errors;
}

async function onSubmitCheckout(e) {
  e.preventDefault();
  const form = e.target;
  const errorBox = document.getElementById("checkoutError");
  const submitBtn = form.querySelector(".submit");
  const data = Object.fromEntries(new FormData(form).entries());

  // Sanitizar campos de texto antes de enviar
  const sanitized = {
    name: sanitizeText(data.name),
    idNumber: sanitizeText(data.idNumber),
    whatsapp: sanitizeText(data.whatsapp),
    email: sanitizeText(data.email),
    department: sanitizeText(data.department),
    city: sanitizeText(data.city),
    address: sanitizeText(data.address),
    paymentMethod: sanitizeText(data.paymentMethod),
  };

  // Validar datos del cliente ANTES de enviar
  const validationErrors = validateCustomerData(sanitized);
  if (validationErrors.length > 0) {
    errorBox.textContent = validationErrors.join(". ");
    errorBox.style.display = "block";
    return;
  }

  const payload = {
    customer: sanitized,
    items: state.cart.map((x) => ({ productId: x.productId, quantity: x.qty })),
    couponCode: state.cuponAplicadoPct > 0 ? state.coupon.code : undefined,
  };

  submitBtn.disabled = true;
  submitBtn.textContent = "Procesando...";
  try {
    await api.post("/api/orders", payload);
    state.cart = [];
    state.cuponAplicadoPct = 0;
    saveCart();
    renderCart();
    document.getElementById("modalBox").innerHTML = `
      <div class="success">
        <div class="check">✓</div>
        <h3>¡Pedido confirmado!</h3>
        <p>Te contactaremos por WhatsApp para coordinar el envío.<br>Llega en 3-4 días hábiles. ¡Gracias por elegir AXUS! 🇨🇴</p>
        <button class="hb solid" style="margin-top:24px;border:none;background:var(--negro);color:#fff;" data-action="closeModal" data-arg="modal">Cerrar</button>
      </div>`;
  } catch (err) {
    errorBox.textContent = err.message || "No pudimos procesar tu pedido. Intenta de nuevo.";
    errorBox.style.display = "block";
    submitBtn.disabled = false;
    submitBtn.textContent = "Confirmar pedido";
  }
}

export function initCheckout() {
  registerAction("startCheckout", () => {
    if (!state.cart.length) return;
    closeCart();
    buildCheckoutForm();
  });
}
