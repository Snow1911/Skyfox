import { state, refreshProducts } from "../state.js";
import { api } from "../api.js";
import { money, escapeHtml } from "../utils.js";
import { registerAction } from "../actions.js";
import { renderGrid } from "../catalog.js";
import { fillCatSelect } from "./categories.js";

let editingId = null;
let removeImageIds = [];
let newImageFiles = [];

function fieldIds() {
  return ["aNombre", "aDesc", "aLong", "aPrice", "aOld", "aBadge", "aColors", "aSizes", "aSpecs"];
}

export function resetForm() {
  fieldIds().forEach((id) => (document.getElementById(id).value = ""));
  document.getElementById("aImgs").value = "";
  editingId = null;
  removeImageIds = [];
  newImageFiles = [];
  document.getElementById("swLimit").classList.remove("on");
  document.getElementById("imgsPreview").innerHTML = "";
  document.getElementById("imgsCurrent").innerHTML = "";
  document.getElementById("prodFormTitle").textContent = "➕ Producto";
}

function renderCurrentImages(product) {
  const box = document.getElementById("imgsCurrent");
  box.innerHTML = (product?.images || [])
    .filter((img) => !removeImageIds.includes(img.id))
    .map((img) => {
      // Validar que la URL sea segura (https o relativa)
      const safeUrl = (img.url || "").startsWith("http") || (img.url || "").startsWith("/")
        ? img.url.replace(/"/g, "&quot;").replace(/'/g, "&#39;")
        : "";
      return `<img src="${safeUrl}" loading="lazy" data-action="marcarQuitarImg" data-arg="${img.id}" title="Clic para quitar">`;
    })
    .join("");
}

export function renderAdminList() {
  document.getElementById("listaAdmin").innerHTML = state.products
    .map(
      (p) => `<div class="item">
        <span>${escapeHtml(p.name)} — ${money(p.price)}</span>
        <span class="item-actions">
          <button style="background:var(--azul);" data-action="editarProducto" data-arg="${p.id}">Editar</button>
          <button style="background:#ff3b30;" data-action="eliminarProducto" data-arg="${p.id}">Borrar</button>
        </span>
      </div>`
    )
    .join("");
}

function buildFormData() {
  const fd = new FormData();
  fd.append("name", document.getElementById("aNombre").value);
  fd.append("category", document.getElementById("aCat").value);
  fd.append("description", document.getElementById("aDesc").value);
  fd.append("longDescription", document.getElementById("aLong").value);
  fd.append("price", document.getElementById("aPrice").value);
  fd.append("oldPrice", document.getElementById("aOld").value || "");
  fd.append("badge", document.getElementById("aBadge").value);
  fd.append("limited", document.getElementById("swLimit").classList.contains("on"));

  const colors = document.getElementById("aColors").value.trim();
  fd.append("colors", JSON.stringify(colors ? colors.split(",").map((x) => x.trim()).filter(Boolean) : []));

  const sizes = document.getElementById("aSizes").value.trim();
  fd.append("sizes", JSON.stringify(sizes ? sizes.split(",").map((x) => x.trim()).filter(Boolean) : []));

  const specsRaw = document.getElementById("aSpecs").value.trim();
  const specs = specsRaw
    ? specsRaw.split("\n").map((l) => l.split(":")).filter((a) => a.length >= 2).map((a) => [a[0].trim(), a.slice(1).join(":").trim()])
    : [];
  fd.append("specs", JSON.stringify(specs));

  if (editingId) fd.append("removeImageIds", JSON.stringify(removeImageIds));
  newImageFiles.forEach((file) => fd.append("images", file));

  return fd;
}

export function editarProducto(id) {
  const p = state.products.find((x) => x.id === id);
  if (!p) return;
  editingId = id;
  removeImageIds = [];
  newImageFiles = [];

  fillCatSelect();
  document.getElementById("aNombre").value = p.name;
  document.getElementById("aCat").value = p.category;
  document.getElementById("aDesc").value = p.description || "";
  document.getElementById("aLong").value = p.longDescription || "";
  document.getElementById("aPrice").value = p.price;
  document.getElementById("aOld").value = p.oldPrice || "";
  document.getElementById("aBadge").value = p.badge || "";
  document.getElementById("swLimit").classList.toggle("on", !!p.limited);
  document.getElementById("aColors").value = (p.colors || []).join(",");
  document.getElementById("aSizes").value = (p.sizes || []).join(",");
  document.getElementById("aSpecs").value = (p.specs || []).map((s) => `${s[0]}:${s[1]}`).join("\n");
  document.getElementById("imgsPreview").innerHTML = "";
  document.getElementById("aImgs").value = "";
  renderCurrentImages(p);
  document.getElementById("prodFormTitle").textContent = "✏️ Editar producto";
  document.querySelector(".admin").scrollTop = 0;
}

export function initAdminProducts() {
  registerAction("toggleSwitch", ({ arg }) => document.getElementById(arg).classList.toggle("on"));

  registerAction("editarProducto", ({ arg }) => editarProducto(Number(arg)));

  registerAction("eliminarProducto", async ({ arg }) => {
    if (!confirm("¿Eliminar producto?")) return;
    try {
      await api.delete(`/api/products/${arg}`);
      await refreshProducts();
      renderGrid();
      renderAdminList();
    } catch (err) {
      alert(err.message);
    }
  });

  registerAction("marcarQuitarImg", ({ arg }) => {
    removeImageIds.push(Number(arg));
    const p = state.products.find((x) => x.id === editingId);
    renderCurrentImages(p);
  });

  registerAction("resetForm", resetForm);

  registerAction("guardarProducto", async () => {
    const name = document.getElementById("aNombre").value;
    const price = document.getElementById("aPrice").value;
    if (!name || !price) { alert("Completa nombre y precio"); return; }

    try {
      const fd = buildFormData();
      if (editingId) await api.putForm(`/api/products/${editingId}`, fd);
      else await api.postForm("/api/products", fd);

      await refreshProducts();
      renderGrid();
      resetForm();
      renderAdminList();
      alert("✅ Guardado");
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById("aImgs").addEventListener("change", (e) => {
    newImageFiles = [...e.target.files];
    const preview = document.getElementById("imgsPreview");
    preview.innerHTML = "";
    newImageFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = document.createElement("img");
        img.src = ev.target.result;
        preview.appendChild(img);
      };
      reader.readAsDataURL(file);
    });
  });
}
