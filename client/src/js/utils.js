// Utilidades puras, sin estado ni dependencias de otros módulos.

export const money = (n) => "$" + Number(n || 0).toLocaleString("es-CO");

export const phSvg =
  '<div class="ph"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.5">' +
  '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/>' +
  '<path d="M21 15l-5-5L5 21"/></svg></div>';

// Escapa texto que viene de la base de datos antes de insertarlo con
// innerHTML. La versión anterior insertaba nombres/descripciones de
// productos y reseñas directo en el HTML — cualquier "<" o "\"" en un campo
// de texto rompía el layout o, peor, ejecutaba HTML/JS arbitrario (XSS).
export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
