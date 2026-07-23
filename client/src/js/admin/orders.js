import { api } from "../api.js";
import { money, escapeHtml } from "../utils.js";
import { registerAction } from "../actions.js";

const ESTADOS = ["pendiente", "confirmado", "enviado", "cancelado"];

export async function renderAdminOrders() {
  const box = document.getElementById("listaOrd");
  box.innerHTML = "Cargando...";
  try {
    const orders = await api.get("/api/orders");
    if (!orders.length) {
      box.innerHTML = `<p class="hint">Todavía no hay pedidos.</p>`;
      return;
    }
    box.innerHTML = orders
      .map((o) => {
        const items = o.items.map((it) => `${it.quantity}× ${escapeHtml(it.productName)}`).join(", ");
        const opts = ESTADOS.map((s) => `<option value="${s}" ${s === o.status ? "selected" : ""}>${s}</option>`).join("");
        return `<div class="item" style="flex-direction:column;align-items:stretch;gap:6px;">
          <div style="display:flex;justify-content:space-between;">
            <b>#${o.id} · ${escapeHtml(o.customerName)}</b><b>${money(o.total)}</b>
          </div>
          <span style="font-size:12px;color:var(--gris2);">${items}</span>
          <span style="font-size:12px;color:var(--gris2);">${escapeHtml(o.city)} · ${escapeHtml(o.whatsapp)}</span>
          <select data-action="cambiarEstadoPedido" data-arg="${o.id}">${opts}</select>
        </div>`;
      })
      .join("");
  } catch (err) {
    box.innerHTML = `<p class="err">${escapeHtml(err.message)}</p>`;
  }
}

export function initAdminOrders() {
  registerAction("cambiarEstadoPedido", async ({ arg, el }) => {
    try {
      await api.put(`/api/orders/${arg}/status`, { status: el.value });
    } catch (err) {
      alert(err.message);
      renderAdminOrders();
    }
  });
}
