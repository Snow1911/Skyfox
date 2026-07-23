import { registerAction } from "../actions.js";
import { initAdminAuth, setOnLoginSuccess } from "./auth.js";
import { initAdminProducts, renderAdminList } from "./products.js";
import { initAdminCategories, fillCatSelect, renderCatList } from "./categories.js";
import { initAdminCoupon, loadCouponForm } from "./coupon.js";
import { initAdminReviews, renderAdminReviewList } from "./reviews.js";
import { initAdminSiteConfig, loadReelsForm } from "./siteConfig.js";
import { initAdminOrders, renderAdminOrders } from "./orders.js";

const TAB_MAP = { prod: "Prod", cat: "Cat", video: "Video", reels: "Reels", cup: "Cup", rev: "Rev", ord: "Ord" };

function showTab(tab) {
  document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
  Object.values(TAB_MAP).forEach((suffix) => (document.getElementById("tab" + suffix).style.display = "none"));
  document.getElementById("tab" + TAB_MAP[tab]).style.display = "block";
  if (tab === "ord") renderAdminOrders();
}

function loadAllAdminPanels() {
  fillCatSelect();
  renderAdminList();
  renderCatList();
  loadCouponForm();
  renderAdminReviewList();
  loadReelsForm();
}

export function initAdmin() {
  initAdminAuth();
  initAdminProducts();
  initAdminCategories();
  initAdminCoupon();
  initAdminReviews();
  initAdminSiteConfig();
  initAdminOrders();

  registerAction("tabAdmin", ({ arg, el }) => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
    el.classList.add("active");
    showTab(arg);
  });

  setOnLoginSuccess(loadAllAdminPanels);
}
