// Estado central del sitio. Los datos de catálogo/reseñas/cupón/config
// viven en el servidor — este módulo solo guarda una copia en memoria para
// no repetir fetches, y se refresca cada vez que el admin cambia algo.
//
// El carrito es la excepción a propósito: es información de ESTA sesión de
// navegador, no del negocio, así que sigue viviendo en localStorage. Ver la
// explicación completa en cart.js.

import { api } from "./api.js";

export const state = {
  products: [],
  categories: [],
  reviews: [],
  coupon: { code: "", percent: 0, active: false },
  siteConfig: { heroVideoUrl: null, reels: [] },
  cart: loadCart(),
  filtroActual: "todos",
  cuponAplicadoPct: 0,
};

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem("axus_cart")) || [];
  } catch {
    return [];
  }
}

export function saveCart() {
  localStorage.setItem("axus_cart", JSON.stringify(state.cart));
}

export async function refreshProducts() {
  state.products = await api.get(
    state.filtroActual === "todos" ? "/api/products" : `/api/products?category=${encodeURIComponent(state.filtroActual)}`
  );
  return state.products;
}

export async function refreshCategories() {
  state.categories = await api.get("/api/categories");
  return state.categories;
}

export async function refreshReviews() {
  state.reviews = await api.get("/api/reviews");
  return state.reviews;
}

export async function refreshCoupon() {
  state.coupon = await api.get("/api/coupon");
  return state.coupon;
}

export async function refreshSiteConfig() {
  state.siteConfig = await api.get("/api/site-config");
  return state.siteConfig;
}

export async function refreshAll() {
  await Promise.all([
    refreshCategories(),
    refreshProducts(),
    refreshReviews(),
    refreshCoupon(),
    refreshSiteConfig(),
  ]);
}
