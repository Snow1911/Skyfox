import { Router } from "express";
import { requireAdmin } from "../middleware/auth.middleware.js";
import { uploadVideo } from "../lib/upload.js";
import {
  getSiteConfig,
  updateHeroVideo,
  removeHeroVideo,
  updateReel,
} from "../controllers/siteConfig.controller.js";

const router = Router();

router.get("/", getSiteConfig);
router.put("/hero-video", requireAdmin, uploadVideo.single("video"), updateHeroVideo);
router.delete("/hero-video", requireAdmin, removeHeroVideo);
router.put("/reels/:slot", requireAdmin, uploadVideo.single("video"), updateReel);

export default router;
