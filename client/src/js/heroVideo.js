import { registerAction } from "./actions.js";

export function applyHeroVideo(url) {
  const hero = document.getElementById("heroVideo");
  const old = hero.querySelector("video");
  if (old) old.remove();

  const fallback = document.getElementById("vidFallback");
  const muteBtn = document.getElementById("vmute");

  if (url) {
    const v = document.createElement("video");
    v.src = url;
    v.autoplay = true;
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.id = "heroVidEl";
    hero.insertBefore(v, fallback);
    fallback.style.display = "none";
    muteBtn.style.display = "flex";
  } else {
    fallback.style.display = "block";
    muteBtn.style.display = "none";
  }
}

export function initHeroVideo() {
  registerAction("toggleVideo", () => {
    const v = document.getElementById("heroVidEl");
    if (!v) return;
    const btn = document.getElementById("vmute");
    if (v.paused) { v.play(); btn.textContent = "❚❚"; }
    else { v.pause(); btn.textContent = "▶"; }
  });
}
