import { Router } from "express";
import { requireAdmin } from "../middleware/auth.middleware.js";
import { uploadProductImages } from "../lib/upload.js";
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/products.controller.js";

const router = Router();

router.get("/", listProducts);
router.get("/:id", getProduct);
router.post("/", requireAdmin, uploadProductImages.array("images", 10), createProduct);
router.put("/:id", requireAdmin, uploadProductImages.array("images", 10), updateProduct);
router.delete("/:id", requireAdmin, deleteProduct);

export default router;
