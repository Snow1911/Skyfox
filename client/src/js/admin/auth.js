import { api, setAdminToken, clearAdminToken, hasAdminToken } from "../api.js";
import { registerAction } from "../actions.js";
import { openModalGeneric, closeModalGeneric } from "../productModal.js";

// onLoginSuccess se inyecta desde admin/index.js para evitar un ciclo de
// imports (index.js ya importa este archivo).
let onLoginSuccess = () => {};
export function setOnLoginSuccess(fn) { onLoginSuccess = fn; }

function showLoggedInUI() {
  document.getElementById("adminLogin").style.display = "none";
  document.getElementById("adminContent").style.display = "block";
  onLoginSuccess();
}

export function initAdminAuth() {
  registerAction("openAdmin", () => openModalGeneric("adminModal"));

  registerAction("loginAdmin", async () => {
    const pass = document.getElementById("clave").value;
    try {
      const { token } = await api.post("/api/auth/login", { username: "admin", password: pass });
      setAdminToken(token);
      showLoggedInUI();
    } catch (err) {
      alert(err.message || "Acceso denegado");
    }
  });

  // Atajo de teclado para abrir el panel, igual que antes.
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") openModalGeneric("adminModal");
  });

  if (hasAdminToken()) showLoggedInUI();
}

export function logoutAdmin() {
  clearAdminToken();
  closeModalGeneric("adminModal");
}
