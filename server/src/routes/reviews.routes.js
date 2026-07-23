import { Router } from "express";
import { requireAdmin } from "../middleware/auth.middleware.js";
import { listReviews, createReview, updateReview, deleteReview } from "../controllers/reviews.controller.js";

const router = Router();

router.get("/", listReviews);
router.post("/", requireAdmin, createReview);
router.put("/:id", requireAdmin, updateReview);
router.delete("/:id", requireAdmin, deleteReview);

export default router;
