import {
  listCategories as repoList,
  createCategory as repoCreate,
  findCategoryByName,
  countProductsInCategory,
  deleteCategoryById,
} from "../db/categories.repo.js";
import { HttpError } from "../middleware/error.middleware.js";

export async function listCategories(req, res, next) {
  try {
    const cats = await repoList();
    res.json(cats.map((c) => c.name));
  } catch (err) {
    next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const name = (req.body.name || "").trim();
    if (!name) throw new HttpError(400, "El nombre de la categoría es obligatorio.");

    const existing = await findCategoryByName(name);
    if (existing) throw new HttpError(409, "Ya existe una categoría con ese nombre.");

    const category = await repoCreate(name);
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const name = decodeURIComponent(req.params.name);
    const category = await findCategoryByName(name);
    if (!category) throw new HttpError(404, "Categoría no encontrada.");

    const count = await countProductsInCategory(category.id);
    if (count > 0) {
      throw new HttpError(409, "No puedes borrar una categoría que tiene productos asociados.");
    }

    await deleteCategoryById(category.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
