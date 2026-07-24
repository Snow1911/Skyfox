import { state, refreshProducts } from "./state.js";
import { money, phSvg, escapeHtml } from "./utils.js";
import { registerAction } from "./actions.js";
import { openProductModal } from "./productModal.js";
import { addToCart } from "./cart.js";

export function renderFiltros() {
  const el = document.getElementById("filtros");
  const activeClass = (c) => (c === state.filtroActual ? "filtro active" : "filtro");
  el.innerHTML =
    `<button class="${activeClass("todos")}" data-action="filtrarCat" data-arg="todos">Todos</button>` +
    state.categories
      .map((c) => `<button class="${activeClass(c)}" data-action="filtrarCat" data-arg="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
      .join("");
}

export function renderGrid() {
  const grid = document.getElementById("grid");
  grid.innerHTML = "";

  state.products.forEach((p, idx) => {
    const ahorro = p.oldPrice && p.oldPrice > p.price
      ? `<div class="ahorro">Ahorras ${money(p.oldPrice - p.price)}</div>`
      : `<div class="ahorro" style="visibility:hidden">.</div>`;
    const oldP = p.oldPrice && p.oldPrice > p.price ? `<small>${money(p.oldPrice)}</small>` : "";
    const img = p.images?.length
      ? `<img src="${p.images[0].url}" loading="lazy" width="400" height="400" decoding="async" onerror="this.classList.add('img-err');this.parentElement.classList.add('img-err')" />`
      : phSvg;
    const multi = p.images?.length > 1 ? `<span class="multi">📷 ${p.images.length}</span>` : "";

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      ${p.badge ? `<span class="badge">${escapeHtml(p.badge)}</span>` : ""}
      ${p.limited ? '<span class="stock">● Pocas</span>' : ""}
      <div class="img-wrap" data-action="verProducto" data-arg="${p.id}">${img}${multi}</div>
      <h3>${escapeHtml(p.name)}</h3>
      <p class="cat">${escapeHtml(p.category)}</p>
      <div class="stars">★★★★★</div>
      <p class="desc">${escapeHtml(p.description)}</p>
      <div class="price">${money(p.price)}${oldP}</div>
      ${ahorro}
      <div class="acc">
        <button data-action="verProducto" data-arg="${p.id}">Ver</button>
        <button class="primary" data-action="addCarritoCatalogo" data-arg="${p.id}">Añadir</button>
      </div>`;
    grid.appendChild(card);
    setTimeout(() => card.classList.add("show"), 50 * idx);
  });
}

export function initCatalog() {
  registerAction("filtrarCat", async ({ arg }) => {
    state.filtroActual = arg;
    renderFiltros();
    await refreshProducts();
    renderGrid();
  });
  registerAction("verProducto", ({ arg }) => openProductModal(Number(arg)));
  registerAction("addCarritoCatalogo", ({ arg }) => {
    const product = state.products.find((p) => p.id === Number(arg));
    if (product) addToCart(product);
  });
}
