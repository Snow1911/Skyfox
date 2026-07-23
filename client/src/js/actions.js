// Registro simple de acciones + delegación de eventos por [data-action].
//
// La versión anterior usaba onclick="..." inline en cada elemento. Eso
// obliga a exponer todas las funciones en `window`, mezcla HTML y JS, y es
// justo lo que impide usar una Content-Security-Policy estricta más
// adelante. Aquí cada módulo se registra una vez con registerAction(), y un
// solo listener en <body> decide a quién llamar según data-action.

const registry = new Map();

export function registerAction(name, handler) {
  registry.set(name, handler);
}

export function initActionDelegation() {
  const dispatch = (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const name = el.dataset.action;
    const handler = registry.get(name);
    if (!handler) {
      console.warn(`Acción sin manejador registrado: "${name}"`);
      return;
    }
    handler({ arg: el.dataset.arg, el, event: e });
  };
  document.addEventListener("click", dispatch);
  // Los <select> (ej. cambiar estado de un pedido) no disparan un click
  // útil al elegir opción; escuchamos también 'change' para esos casos.
  document.addEventListener("change", (e) => {
    if (e.target.tagName === "SELECT") dispatch(e);
  });
}
