// A diferencia de la versión anterior (nombres, ciudades y horas
// inventadas al azar), esto muestra pedidos REALES y anonimizados que
// vienen de /api/orders/recent-public. Si todavía no hay pedidos, no se
// muestra nada — no rellenamos con datos falsos solo para que "se vea vivo".

import { api } from "./api.js";
import { escapeHtml } from "./utils.js";
import { registerAction } from "./actions.js";

function timeAgo(iso) {
  const diffMs = Date.now() - new Date(iso.replace(" ", "T") + "Z").getTime();
  const mins = Math.max(1, Math.round(diffMs / 60000));
  if (mins < 60) return `hace ${mins} min`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `hace ${hours} h`;
  return "hace más de un día";
}

async function showNextProof() {
  let orders = [];
  try {
    orders = await api.get("/api/orders/recent-public");
  } catch {
    return;
  }
  if (!orders.length) return;

  const o = orders[Math.floor(Math.random() * orders.length)];
  const p = document.getElementById("proof");
  document.getElementById("proofAv").textContent = o.displayName?.[0] || "A";
  p.querySelector("#proofTxt").innerHTML =
    `<b>${escapeHtml(o.displayName)} de ${escapeHtml(o.city)}</b>realizó una compra ${timeAgo(o.createdAt)} <span class="ver">· Verificada ✓</span>`;
  p.classList.add("show");
  setTimeout(() => p.classList.remove("show"), 5500);
}

export function initSocialProof() {
  registerAction("closeFlash", () => document.getElementById("flash").classList.remove("show"));
  setTimeout(() => document.getElementById("flash").classList.add("show"), 5000);

  setTimeout(() => {
    showNextProof();
    setInterval(showNextProof, 16000);
  }, 10000);
}
