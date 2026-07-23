// Cliente HTTP muy delgado sobre fetch. Todos los módulos hablan con el
// backend a través de este archivo — si algún día cambia la URL base, o
// queremos añadir reintentos/logging, este es el único lugar que toca.

// En desarrollo usa el puerto local; en producción (Vercel) la API está
// en el mismo dominio (mismo origen), así que se usa ruta relativa.
const BASE_URL = import.meta.env.VITE_API_URL || "";

function authHeaders() {
  const token = sessionStorage.getItem("axus_admin_token");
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

export function setAdminToken(token) {
  sessionStorage.setItem("axus_admin_token", token);
}
export function clearAdminToken() {
  sessionStorage.removeItem("axus_admin_token");
}
export function hasAdminToken() {
  return !!sessionStorage.getItem("axus_admin_token");
}
