import { registerAction } from "./actions.js";

export function initFaq() {
  registerAction("toggleFaq", ({ el }) => el.classList.toggle("open"));
}
