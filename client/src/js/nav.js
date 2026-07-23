import { registerAction } from "./actions.js";

function showPage(id) {
  document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo(0, 0);
  updateNav();
}

export function goHome(anchor) {
  showPage("pageHome");
  if (anchor) {
    setTimeout(() => {
      const el = document.getElementById(anchor);
      if (el) el.scrollIntoView();
    }, 60);
  }
}

export function updateNav() {
  const nav = document.getElementById("nav");
  const homeActive = document.getElementById("pageHome").classList.contains("active");
  if (homeActive && window.scrollY < window.innerHeight - 100) {
    nav.classList.add("dark-nav");
  } else {
    nav.classList.remove("dark-nav");
    nav.style.background = window.scrollY > 40 ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.8)";
  }
}

export function initNav() {
  window.addEventListener("scroll", updateNav);

  registerAction("goHome", ({ arg }) => goHome(arg));
  registerAction("showWarranty", () => showPage("pageGarantia"));
  registerAction("toggleMobileMenu", () => {
    document.querySelector(".nav-links").classList.toggle("mobile-open");
  });

  updateNav();
}
