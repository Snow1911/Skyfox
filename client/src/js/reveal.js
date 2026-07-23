// Anima secciones con .reveal-up / .reveal-scale cuando entran en pantalla.
const io = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("in"); }),
  { threshold: 0.12 }
);

export function observeReveals() {
  document.querySelectorAll(".reveal-up,.reveal-scale").forEach((el) => io.observe(el));
}
