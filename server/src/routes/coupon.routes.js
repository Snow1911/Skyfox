import { Router } from "express";
import { requireAdmin } from "../middleware/auth.middleware.js";
import { getCoupon, updateCoupon, applyCoupon } from "../controllers/coupon.controller.js";

const router = Router();

router.get("/", getCoupon);
router.put("/", requireAdmin, updateCoupon);
router.post("/apply", applyCoupon);

export default router;
