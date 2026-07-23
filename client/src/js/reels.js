import { state } from "./state.js";
import { escapeHtml } from "./utils.js";

export function renderReels() {
  const el = document.getElementById("reelsGrid");
  el.innerHTML = state.siteConfig.reels
    .map((r, i) => {
      const inner = r.videoUrl
        ? `<video src="${r.videoUrl}" muted loop playsinline></video>`
        : `<div class="placeholder"><svg viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg><span style="font-size:12px;">Sube tu video</span></div>`;
      return `<div class="reel-card"><div class="num">${i + 1}</div><div class="reel-frame">${inner}<div class="pname">${escapeHtml(r.name || "Producto")}</div></div></div>`;
    })
    .join("");

  document.querySelectorAll(".reel-frame video").forEach((v) => {
    const ob = new IntersectionObserver(
      (entries) => entries.forEach((e) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause())),
      { threshold: 0.5 }
    );
    ob.observe(v);
  });
}
