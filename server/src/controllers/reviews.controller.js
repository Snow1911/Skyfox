import {
  listReviews as repoList,
  createReview as repoCreate,
  updateReview as repoUpdate,
  deleteReview as repoDelete,
} from "../db/reviews.repo.js";
import { HttpError } from "../middleware/error.middleware.js";

export async function listReviews(req, res, next) {
  try {
    res.json(await repoList());
  } catch (err) {
    next(err);
  }
}

export async function createReview(req, res, next) {
  try {
    const { text, name, city } = req.body;
    if (!text || !name) throw new HttpError(400, "Texto y nombre son obligatorios.");
    res.status(201).json(await repoCreate(text, name, city || ""));
  } catch (err) {
    next(err);
  }
}

export async function updateReview(req, res, next) {
  try {
    const id = Number(req.params.id);
    const { text, name, city } = req.body;
    res.json(await repoUpdate(id, text, name, city));
  } catch (err) {
    next(err);
  }
}

export async function deleteReview(req, res, next) {
  try {
    await repoDelete(Number(req.params.id));
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
