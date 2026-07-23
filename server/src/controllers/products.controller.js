import { findCategoryByName } from "../db/categories.repo.js";
import {
  listProducts as repoList,
  findProductById,
  createProduct as repoCreate,
  updateProduct as repoUpdate,
  deleteProduct as repoDelete,
} from "../db/products.repo.js";
import { HttpError } from "../middleware/error.middleware.js";
import { uploadProductImagesToSupabase } from "../lib/upload.js";

function serializeProduct(product) {
  return {
    id: product.id,
    name: product.name,
    category: product.categoryName,
    description: product.description,
    longDescription: product.longDescription,
    price: product.price,
    oldPrice: product.oldPrice,
    badge: product.badge,
    limited: !!product.limited,
    colors: JSON.parse(product.colors || "[]"),
    sizes: JSON.parse(product.sizes || "[]"),
    specs: JSON.parse(product.specs || "[]"),
    images: (product.images || []).map((img) => ({ id: img.id, url: img.url })),
  };
}

function parseJsonArraySafe(value, fallback = []) {
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export async function listProducts(req, res, next) {
  try {
    const { category } = req.query;
    const products = await repoList(category);
    res.json(products.map(serializeProduct));
  } catch (err) {
    next(err);
  }
}

export async function getProduct(req, res, next) {
  try {
    const product = await findProductById(Number(req.params.id));
    if (!product) throw new HttpError(404, "Producto no encontrado.");
    res.json(serializeProduct(product));
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const b = req.body;
    if (!b.name || !b.price || !b.category) {
      throw new HttpError(400, "Nombre, precio y categoría son obligatorios.");
    }

    const category = await findCategoryByName(b.category);
    if (!category) throw new HttpError(400, `La categoría "${b.category}" no existe.`);

    const files = req.files || [];
    const imageUrls = files.length > 0 ? await uploadProductImagesToSupabase(files) : [];
    const product = await repoCreate({
      name: b.name,
      description: b.description || "",
      longDescription: b.longDescription || null,
      price: Number(b.price),
      oldPrice: b.oldPrice ? Number(b.oldPrice) : null,
      badge: b.badge || null,
      limited: b.limited === "true" || b.limited === true,
      colors: JSON.stringify(parseJsonArraySafe(b.colors)),
      sizes: JSON.stringify(parseJsonArraySafe(b.sizes)),
      specs: JSON.stringify(parseJsonArraySafe(b.specs)),
      categoryId: category.id,
      imageUrls,
    });

    res.status(201).json(serializeProduct(product));
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await findProductById(id);
    if (!existing) throw new HttpError(404, "Producto no encontrado.");

    const b = req.body;
    let categoryId = existing.categoryId;
    if (b.category) {
      const category = await findCategoryByName(b.category);
      if (!category) throw new HttpError(400, `La categoría "${b.category}" no existe.`);
      categoryId = category.id;
    }

    const removeImageIds = parseJsonArraySafe(b.removeImageIds).map(Number);

    const newFiles = req.files || [];
    const newImageUrls = newFiles.length > 0 ? await uploadProductImagesToSupabase(newFiles) : [];
    const product = await repoUpdate(id, {
      name: b.name ?? existing.name,
      description: b.description ?? existing.description,
      longDescription: b.longDescription ?? existing.longDescription,
      price: b.price ? Number(b.price) : existing.price,
      oldPrice: b.oldPrice !== undefined ? (b.oldPrice ? Number(b.oldPrice) : null) : existing.oldPrice,
      badge: b.badge !== undefined ? b.badge : existing.badge,
      limited: b.limited !== undefined ? (b.limited === "true" || b.limited === true) : !!existing.limited,
      colors: b.colors !== undefined ? JSON.stringify(parseJsonArraySafe(b.colors)) : existing.colors,
      sizes: b.sizes !== undefined ? JSON.stringify(parseJsonArraySafe(b.sizes)) : existing.sizes,
      specs: b.specs !== undefined ? JSON.stringify(parseJsonArraySafe(b.specs)) : existing.specs,
      categoryId,
      removeImageIds,
      newImageUrls,
    });

    res.json(serializeProduct(product));
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const id = Number(req.params.id);
    const existing = await findProductById(id);
    if (!existing) throw new HttpError(404, "Producto no encontrado.");

    await repoDelete(id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
