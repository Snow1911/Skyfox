import {
  getSiteConfig as repoGetConfig,
  setHeroVideoUrl,
  listReels,
  upsertReel,
} from "../db/siteConfig.repo.js";
import { HttpError } from "../middleware/error.middleware.js";
import { uploadVideoToSupabase } from "../lib/upload.js";

export async function getSiteConfig(req, res, next) {
  try {
    const [config, reels] = await Promise.all([repoGetConfig(), listReels()]);
    res.json({
      heroVideoUrl: config?.heroVideoUrl || null,
      reels: reels.map((r) => ({ slot: r.slot, name: r.name, videoUrl: r.videoUrl })),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateHeroVideo(req, res, next) {
  try {
    if (!req.file) throw new HttpError(400, "Sube un archivo de video.");
    const url = await uploadVideoToSupabase(req.file);
    res.json(await setHeroVideoUrl(url));
  } catch (err) {
    next(err);
  }
}

export async function removeHeroVideo(req, res, next) {
  try {
    res.json(await setHeroVideoUrl(null));
  } catch (err) {
    next(err);
  }
}

export async function updateReel(req, res, next) {
  try {
    const slot = Number(req.params.slot);
    if (![0, 1, 2].includes(slot)) throw new HttpError(400, "Slot de reel inválido (usa 0, 1 o 2).");

    const name = req.body.name !== undefined ? req.body.name : undefined;
    const videoUrl = req.file ? await uploadVideoToSupabase(req.file) : undefined;

    res.json(await upsertReel(slot, name, videoUrl));
  } catch (err) {
    next(err);
  }
}
