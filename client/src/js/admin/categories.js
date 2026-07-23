import { state, refreshCategories, refreshProducts } from "../state.js";
import { api } from "../api.js";
import { escapeHtml } from "../utils.js";
import { registerAction } from "../actions.js";
import { renderFiltros, renderGrid } from "../catalog.js";

export function fillCatSelect() {
  document.getElementById("aCat").innerHTML = state.categories.map((c) => `<option>${escapeHtml(c)}</option>`).join("");
}

export function renderCatList() {
  document.getElementById("listaCat").innerHTML = state.categories
    .map((c) => `<span class="cat-chip">${escapeHtml(c)} <button data-action="eliminarCat" data-arg="${encodeURIComponent(c)}">×</button></span>`)
    .join("");
}

async function refreshCatalogUI() {
  await refreshCategories();
  await refreshProducts();
  renderFiltros();
  renderGrid();
  fillCatSelect();
  renderCatList();
}

export function initAdminCategories() {
  registerAction("agregarCat", async () => {
    const input = document.getElementById("nuevaCat");
    const name = input.value.trim();
    if (!name) return;
    try {
      await api.post("/api/categories", { name });
      input.value = "";
      await refreshCatalogUI();
    } catch (err) {
      alert(err.message);
    }
  });

  registerAction("eliminarCat", async ({ arg }) => {
    if (!confirm("¿Eliminar categoría?")) return;
    try {
      await api.delete(`/api/categories/${arg}`);
      await refreshCatalogUI();
    } catch (err) {
      alert(err.message);
    }
  });
}
