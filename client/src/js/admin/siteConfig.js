import { state, refreshSiteConfig } from "../state.js";
import { api } from "../api.js";
import { registerAction } from "../actions.js";
import { applyHeroVideo } from "../heroVideo.js";
import { renderReels } from "../reels.js";

export function loadReelsForm() {
  state.siteConfig.reels.forEach((r, i) => {
    const input = document.getElementById(`r${i}name`);
    if (input) input.value = r.name || "";
  });
}

export function initAdminSiteConfig() {
  registerAction("guardarHeroVid", async () => {
    const file = document.getElementById("heroVidFile").files[0];
    if (!file) { alert("Sube un video primero"); return; }
    const fd = new FormData();
    fd.append("video", file);
    try {
      await api.putForm("/api/site-config/hero-video", fd);
      await refreshSiteConfig();
      applyHeroVideo(state.siteConfig.heroVideoUrl);
      alert("✅ Video de portada guardado");
    } catch (err) {
      alert(err.message);
    }
  });

  registerAction("quitarHeroVid", async () => {
    await api.delete("/api/site-config/hero-video");
    await refreshSiteConfig();
    applyHeroVideo(state.siteConfig.heroVideoUrl);
    alert("Video quitado");
  });

  registerAction("guardarReels", async () => {
    try {
      for (let slot = 0; slot < 3; slot++) {
        const name = document.getElementById(`r${slot}name`).value;
        const file = document.getElementById(`r${slot}file`).files[0];
        const fd = new FormData();
        fd.append("name", name);
        if (file) fd.append("video", file);
        await api.putForm(`/api/site-config/reels/${slot}`, fd);
      }
      await refreshSiteConfig();
      renderReels();
      alert("✅ Reels guardados");
    } catch (err) {
      alert(err.message);
    }
  });
}
