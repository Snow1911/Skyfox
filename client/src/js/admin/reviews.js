import { state, refreshReviews } from "../state.js";
import { api } from "../api.js";
import { escapeHtml } from "../utils.js";
import { registerAction } from "../actions.js";
import { renderReviews } from "../reviews.js";

let editingId = null;

export function resetReviewForm() {
  document.getElementById("rvText").value = "";
  document.getElementById("rvName").value = "";
  document.getElementById("rvCity").value = "";
  editingId = null;
}

export function renderAdminReviewList() {
  document.getElementById("listaRev").innerHTML = state.reviews
    .map(
      (r) => `<div class="item">
        <span>${escapeHtml(r.name)} — ${escapeHtml(r.city)}</span>
        <span class="item-actions">
          <button style="background:var(--azul);" data-action="editarReview" data-arg="${r.id}">Editar</button>
          <button style="background:#ff3b30;" data-action="eliminarReview" data-arg="${r.id}">Borrar</button>
        </span>
      </div>`
    )
    .join("");
}

export function initAdminReviews() {
  registerAction("editarReview", ({ arg }) => {
    const r = state.reviews.find((x) => x.id === Number(arg));
    if (!r) return;
    editingId = r.id;
    document.getElementById("rvText").value = r.text;
    document.getElementById("rvName").value = r.name;
    document.getElementById("rvCity").value = r.city;
    document.querySelector(".admin").scrollTop = 0;
  });

  registerAction("eliminarReview", async ({ arg }) => {
    if (!confirm("¿Eliminar?")) return;
    await api.delete(`/api/reviews/${arg}`);
    await refreshReviews();
    renderReviews();
    renderAdminReviewList();
  });

  registerAction("resetReview", resetReviewForm);

  registerAction("guardarReview", async () => {
    const text = document.getElementById("rvText").value.trim();
    const name = document.getElementById("rvName").value.trim();
    const city = document.getElementById("rvCity").value.trim();
    if (!text || !name) { alert("Completa texto y nombre"); return; }

    if (editingId) await api.put(`/api/reviews/${editingId}`, { text, name, city });
    else await api.post("/api/reviews", { text, name, city });

    resetReviewForm();
    await refreshReviews();
    renderReviews();
    renderAdminReviewList();
  });
}
