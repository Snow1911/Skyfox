import { state } from "./state.js";

export function applyCouponDisplay() {
  document.getElementById("codeText").textContent = state.coupon.code || "—";
  document.getElementById("cupPctTxt").textContent = `${state.coupon.percent || 0}% OFF en toda la tienda`;
  document.getElementById("cuponSec").style.display = state.coupon.active ? "block" : "none";
}

// Cuenta regresiva puramente cosmética (no representa un vencimiento real
// guardado en el servidor). Reinicia cada 4 horas para dar sensación de
// urgencia; es la misma idea que la versión anterior, pero la dejamos
// separada del resto de la lógica de cupón para que quede claro que es
// decorativa, no una fuente de verdad.
export function initCouponTimer() {
  function tick() {
    const total = 4 * 3600;
    const rest = total - (Math.floor(Date.now() / 1000) % total);
    document.getElementById("cupH").textContent = String(Math.floor(rest / 3600)).padStart(2, "0");
    document.getElementById("cupM").textContent = String(Math.floor((rest % 3600) / 60)).padStart(2, "0");
    document.getElementById("cupS").textContent = String(rest % 60).padStart(2, "0");
  }
  setInterval(tick, 1000);
  tick();
}
