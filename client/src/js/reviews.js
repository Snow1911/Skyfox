import { state } from "./state.js";
import { escapeHtml } from "./utils.js";

export function renderReviews() {
  document.getElementById("testiCards").innerHTML = state.reviews
    .map(
      (r) => `<div class="tcard">
        <div class="stars">★★★★★</div>
        <p>"${escapeHtml(r.text)}"</p>
        <div class="foot"><b>${escapeHtml(r.name)}</b><span>${escapeHtml(r.city)}</span></div>
      </div>`
    )
    .join("");
}
