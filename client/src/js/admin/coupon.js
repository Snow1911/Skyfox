import { state, refreshCoupon } from "../state.js";
import { api } from "../api.js";
import { registerAction } from "../actions.js";
import { applyCouponDisplay } from "../coupon.js";

export function loadCouponForm() {
  document.getElementById("cupCodeIn").value = state.coupon.code;
  document.getElementById("cupPctIn").value = state.coupon.percent;
  document.getElementById("swCup").classList.toggle("on", !!state.coupon.active);
}

export function initAdminCoupon() {
  registerAction("toggleCuponSwitch", ({ el }) => el.classList.toggle("on"));

  registerAction("guardarCupon", async () => {
    const code = document.getElementById("cupCodeIn").value.trim().toUpperCase();
    const percent = Number(document.getElementById("cupPctIn").value) || 0;
    const active = document.getElementById("swCup").classList.contains("on");
    if (active && (!code || !percent)) { alert("Completa código y %"); return; }

    try {
      await api.put("/api/coupon", { code, percent, active });
      await refreshCoupon();
      applyCouponDisplay();
      alert("✅ Guardado");
    } catch (err) {
      alert(err.message);
    }
  });
}
