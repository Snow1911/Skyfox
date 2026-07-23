// Solo confirmación visual: no hay endpoint de newsletter en el backend
// todavía. Si más adelante quieres capturar correos de verdad, lo natural
// es agregar una tabla Subscriber + POST /api/newsletter aquí mismo.
export function initNewsletter() {
  document.getElementById("newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    alert("✅ ¡Gracias por unirte! Pronto recibirás nuestras novedades.");
    e.target.reset();
  });
}
