import { state } from "./state.js";
import { money, phSvg, escapeHtml } from "./utils.js";
import { registerAction } from "./actions.js";
import { addToCart } from "./cart.js";
import { openCart } from "./cart.js";

let seleccionado = null;
let galIndex = 0;

export function openModalGeneric(id) {
  document.getElementById(id).classList.add("active-modal");
  document.body.style.overflow = "hidden";
}
export function closeModalGeneric(id) {
  document.getElementById(id).classList.remove("active-modal");
  document.body.style.overflow = "";
}

function paintGallery() {
  const p = seleccionado;
  const main = document.getElementById("pmMain");
  const th = document.getElementById("pmThumbs");
  const images = p.images || [];

  if (images.length) {
    const nav = images.length > 1
      ? `<button class="navbtn prev" data-action="galNav" data-arg="-1">‹</button>
         <button class="navbtn next" data-action="galNav" data-arg="1">›</button>
         <div class="counter">${galIndex + 1} / ${images.length}</div>`
      : "";
    main.innerHTML = `<img src="${images[galIndex].url}" data-action="zoomImg" data-arg="${galIndex}" loading="lazy" decoding="async" />${nav}`;
    th.innerHTML = images
      .map((im, k) => `<div class="${k === galIndex ? "act" : ""}" data-action="galSet" data-arg="${k}"><img src="${im.url}" loading="lazy" width="62" height="62" decoding="async" /></div>`)
      .join("");
  } else {
    main.innerHTML = phSvg;
    th.innerHTML = "";
  }
}

export function openProductModal(id) {
  const p = state.products.find((x) => x.id === id);
  if (!p) return;
  seleccionado = p;
  galIndex = 0;

  document.getElementById("pmBadge").textContent = p.badge || "AXUS";
  document.getElementById("pmName").textContent = p.name;
  document.getElementById("pmDesc").textContent = p.description;
  document.getElementById("pmPrice").textContent = money(p.price);
  document.getElementById("pmAhorro").textContent =
    p.oldPrice && p.oldPrice > p.price ? `Antes ${money(p.oldPrice)} · Ahorras ${money(p.oldPrice - p.price)}` : "";
  document.getElementById("pmUrg").style.display = p.limited ? "block" : "none";
  document.getElementById("pmViewers").textContent = Math.floor(Math.random() * 20) + 8;
  document.getElementById("pmLongDesc").innerHTML = p.longDescription
    ? `<p class="longdesc">${escapeHtml(p.longDescription)}</p>` : "";
  document.getElementById("pmSpecsBox").innerHTML = p.specs?.length
    ? `<p class="label">Especificaciones</p><div class="specsbox">` +
      p.specs.map((s) => `<div class="sr"><span>${escapeHtml(s[0])}</span><b>${escapeHtml(s[1])}</b></div>`).join("") +
      `</div>` : "";
  document.getElementById("pmColorsBox").innerHTML = p.colors?.length
    ? `<p class="label">Color</p><div class="colors">` +
      p.colors.map((c, k) => `<div class="${k === 0 ? "act" : ""}" style="background:${escapeHtml(c)};" data-action="selColor"></div>`).join("") +
      `</div>` : "";
  document.getElementById("pmSizesBox").innerHTML = p.sizes?.length
    ? `<p class="label">Talla</p><div class="sizes">` +
      p.sizes.map((s, k) => `<button class="${k === 0 ? "act" : ""}" data-action="selSize">${escapeHtml(s)}</button>`).join("") +
      `</div>` : "";

  paintGallery();
  openModalGeneric("pmodal");
}

export function initProductModal() {
  registerAction("closeModal", ({ arg }) => closeModalGeneric(arg));
  registerAction("galNav", ({ arg }) => {
    const len = seleccionado.images.length;
    galIndex = (galIndex + Number(arg) + len) % len;
    paintGallery();
  });
  registerAction("galSet", ({ arg }) => { galIndex = Number(arg); paintGallery(); });
  registerAction("zoomImg", () => {
    document.getElementById("lightboxImg").src = seleccionado.images[galIndex].url;
    document.getElementById("lightbox").classList.add("open");
  });
  registerAction("closeLightbox", () => document.getElementById("lightbox").classList.remove("open"));
  registerAction("selColor", ({ el }) => {
    el.parentElement.querySelectorAll("div").forEach((x) => x.classList.remove("act"));
    el.classList.add("act");
  });
  registerAction("selSize", ({ el }) => {
    el.parentElement.querySelectorAll("button").forEach((x) => x.classList.remove("act"));
    el.classList.add("act");
  });
  registerAction("addFromModal", () => {
    addToCart(seleccionado);
    closeModalGeneric("pmodal");
  });
  registerAction("buyNow", () => {
    addToCart(seleccionado, true);
    closeModalGeneric("pmodal");
    openCart();
  });

  // Cierra el modal si se hace clic fuera del contenido (en el overlay).
  ["pmodal", "modal", "adminModal"].forEach((id) => {
    document.getElementById(id).addEventListener("click", (e) => {
      if (e.target.id === id) closeModalGeneric(id);
    });
  });
}
