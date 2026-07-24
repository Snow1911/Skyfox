// Cliente HTTP muy delgado sobre fetch. Todos los módulos hablan con el
// backend a través de este archivo — si algún día cambia la URL base, o
// queremos añadir reintentos/logging, este es el único lugar que toca.

// En desarrollo usa el puerto local; en producción (Vercel) la API está
// en el mismo dominio (mismo origen), así que se usa ruta relativa.
const BASE_URL = import.meta.env.VITE_API_URL || "";

// --- Almacenamiento del token admin con fallback para iOS/Safari ---
// Safari (especialmente en modo privado e ITP) puede bloquear o limpiar
// sessionStorage entre pestañas. Usamos sessionStorage como primary porque
// es más seguro (se borra al cerrar la pestaña), pero caemos a localStorage
// como fallback si sessionStorage no está disponible o falla en iOS.
const STORAGE_KEY = "axus_admin_token";

function getStorage() {    // Primero intenta sessionStorage (ideal). Probamos TANTO getItem como
    // setItem porque en iOS Private Browsing (algunas versiones de Safari)
    // getItem funciona pero setItem lanza excepción.
  try {
    sessionStorage.setItem("__test", "1");
    sessionStorage.removeItem("__test");
    return sessionStorage;
  } catch {
    // Fallback a localStorage si sessionStorage falla (iOS Private Browsing
    // en algunas versiones puede lanzar excepción con sessionStorage)
    try {
      localStorage.setItem("__test", "1");
      localStorage.removeItem("__test");
      return localStorage;
    } catch {
      return null; // Sin almacenamiento disponible
    }
  }
}

function getAdminToken() {
  const store = getStorage();
  if (!store) return null;
  try {
    return store.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function setAdminToken(token) {
  const store = getStorage();
  if (!store) return;
  try {
    store.setItem(STORAGE_KEY, token);
    // Sincronización: si usamos localStorage como fallback, también
    // intentamos sessionStorage para que si iOS recobra la funcionalidad
    // no haya inconsistencias.
    if (store === localStorage) {
      try { sessionStorage.setItem(STORAGE_KEY, token); } catch {}
    }
  } catch {}
}

function clearAdminTokenFn() {
  const store = getStorage();
  if (!store) return;
  try {
    store.removeItem(STORAGE_KEY);
    // Limpia ambos almacenes
    try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  } catch {}
}

function hasAdminTokenFn() {
  return !!getAdminToken();
}

function authHeaders() {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handle(res) {
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data?.error || `Error ${res.status}`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  get(path) {
    return fetch(`${BASE_URL}${path}`, { headers: { ...authHeaders() } }).then(handle);
  },
  post(path, body) {
    return fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(body),
    }).then(handle);
  },
  put(path, body) {
    return fetch(`${BASE_URL}${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(body),
    }).then(handle);
  },
  delete(path) {
    return fetch(`${BASE_URL}${path}`, { method: "DELETE", headers: { ...authHeaders() } }).then(handle);
  },
  // Para creación/edición de productos y subida de video, que van con
  // multipart/form-data (archivos). No se pone Content-Type a mano: el
  // navegador arma el boundary correcto solo si lo dejamos.
  postForm(path, formData) {
    return fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { ...authHeaders() },
      body: formData,
    }).then(handle);
  },
  putForm(path, formData) {
    return fetch(`${BASE_URL}${path}`, {
      method: "PUT",
      headers: { ...authHeaders() },
      body: formData,
    }).then(handle);
  },
};

// Exportamos las funciones wrapper en lugar de acceder directamente a
// sessionStorage, para que todos los módulos que importan estas funciones
// (admin/auth.js, etc.) se beneficien del fallback automáticamente.
export { setAdminToken, clearAdminTokenFn as clearAdminToken, hasAdminTokenFn as hasAdminToken };
