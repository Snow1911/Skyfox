import { Router } from "express";
import { requireAdmin } from "../middleware/auth.middleware.js";
import {
  createOrder,
  listOrders,
  updateOrderStatus,
  recentPublicOrders,
} from "../controllers/orders.controller.js";

const router = Router();

router.post("/", createOrder);
router.get("/recent-public", recentPublicOrders);
router.get("/", requireAdmin, listOrders);
router.put("/:id/status", requireAdmin, updateOrderStatus);

export default router;
