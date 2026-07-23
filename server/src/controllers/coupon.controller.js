import { getCoupon as repoGet, upsertCoupon } from "../db/coupon.repo.js";
import { HttpError } from "../middleware/error.middleware.js";

export async function getCoupon(req, res, next) {
  try {
    const coupon = await repoGet();
    res.json(coupon || { code: "", percent: 0, active: false });
  } catch (err) {
    next(err);
  }
}

export async function updateCoupon(req, res, next) {
  try {
    const { code, percent, active } = req.body;
    if (active && (!code || !percent)) {
      throw new HttpError(400, "Código y porcentaje son obligatorios para activar el cupón.");
    }
    const coupon = await upsertCoupon((code || "").toUpperCase(), Number(percent || 0), !!active);
    res.json(coupon);
  } catch (err) {
    next(err);
  }
}

// Verifica un código ingresado por el cliente contra el cupón activo.
// La validación vive en el servidor: el cliente nunca decide si un
// descuento es válido.
export async function applyCoupon(req, res, next) {
  try {
    const { code } = req.body;
    const coupon = await repoGet();
    if (coupon && coupon.active && coupon.code === (code || "").toUpperCase()) {
      return res.json({ valid: true, percent: coupon.percent });
    }
    res.json({ valid: false, percent: 0 });
  } catch (err) {
    next(err);
  }
}
