import { Router } from "express";
import { requireAdmin } from "../middleware/auth.middleware.js";
import { listCategories, createCategory, deleteCategory } from "../controllers/categories.controller.js";

const router = Router();

router.get("/", listCategories);
router.post("/", requireAdmin, createCategory);
router.delete("/:name", requireAdmin, deleteCategory);

export default router;
