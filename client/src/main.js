import "./css/base.css";
import "./css/hero.css";
import "./css/sections.css";
import "./css/catalog.css";
import "./css/social.css";
import "./css/cart.css";
import "./css/modal.css";
import "./css/admin.css";
import "./css/responsive.css";

import { initActionDelegation, registerAction } from "./js/actions.js";
import { initHeroBg } from "./js/heroBg.js";
import { initNav } from "./js/nav.js";
import { initHeroVideo, applyHeroVideo } from "./js/heroVideo.js";
import { observeReveals } from "./js/reveal.js";
import { initProductModal } from "./js/productModal.js";
import { initCart, renderCart } from "./js/cart.js";
import { initCheckout } from "./js/checkout.js";
import { initCatalog, renderFiltros, renderGrid } from "./js/catalog.js";
import { renderReviews } from "./js/reviews.js";
import { renderReels } from "./js/reels.js";
import { initFaq } from "./js/faq.js";
import { initCouponTimer, applyCouponDisplay } from "./js/coupon.js";
import { initSocialProof } from "./js/socialProof.js";
import { initNewsletter } from "./js/newsletter.js";
import { initAdmin } from "./js/admin/index.js";
import { state, refreshAll } from "./js/state.js";

async function bootstrap() {
  // Delegación de eventos primero: todo lo demás registra sus acciones
  // contra este único listener, así que tiene que existir antes.
  initActionDelegation();

  // Botón flotante de WhatsApp
  registerAction("openWhatsApp", () => {
    window.open("https://wa.me/573018861855", "_blank");
  });

  initHeroBg();
  initNav();
  initHeroVideo();
  initProductModal();
  initCart();
  initCheckout();
  initCatalog();
  initFaq();
  initCouponTimer();
  initSocialProof();
  initNewsletter();
  initAdmin();

  try {
    await refreshAll();
  } catch (err) {
    console.error("No se pudo conectar con la API de AXUS:", err);
  }

  renderFiltros();
  renderGrid();
  renderCart();
  renderReviews();
  renderReels();
  applyCouponDisplay();
  applyHeroVideo(state.siteConfig.heroVideoUrl);
  observeReveals();
}

bootstrap();
