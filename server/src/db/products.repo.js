import { supabase } from "./connection.js";

function normalizeProduct(product) {
  return {
    ...product,
    categoryName: product.Category?.name || product.categoryName,
    images: product.ProductImage || product.images || [],
  };
}

function stripRelationFields(product) {
  const { Category, ProductImage, ...rest } = product;
  return rest;
}

export async function listProducts(categoryName) {
  let query = supabase
    .from("Product")
    .select("*, Category(name), ProductImage(*)")
    .order("id", { ascending: true });

  if (categoryName && categoryName !== "todos") {
    // First get the category id
    const { data: cat } = await supabase
      .from("Category")
      .select("id")
      .eq("name", categoryName)
      .limit(1);
    if (!cat?.[0]) return [];
    query = query.eq("categoryId", cat[0].id);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(normalizeProduct);
}

export async function findProductById(id) {
  const { data, error } = await supabase
    .from("Product")
    .select("*, Category(name), ProductImage(*)")
    .eq("id", id)
    .limit(1);
  if (error) throw error;
  if (!data?.[0]) return null;
  return normalizeProduct(data[0]);
}

export async function createProduct(data) {
  const { data: newProduct, error } = await supabase
    .from("Product")
    .insert({
      name: data.name,
      description: data.description,
      longDescription: data.longDescription,
      price: data.price,
      oldPrice: data.oldPrice,
      badge: data.badge,
      limited: data.limited,
      colors: data.colors,
      sizes: data.sizes,
      specs: data.specs,
      categoryId: data.categoryId,
      updatedAt: new Date().toISOString(),
    })
    .select("*, Category(name), ProductImage(*)");
  if (error) throw error;

  const id = newProduct[0].id;

  for (let order = 0; order < (data.imageUrls || []).length; order++) {
    const { error: imgErr } = await supabase
      .from("ProductImage")
      .insert({ url: data.imageUrls[order], order, productId: id });
    if (imgErr) throw imgErr;
  }

  return findProductById(id);
}

export async function updateProduct(id, data) {
  const { error } = await supabase
    .from("Product")
    .update({
      name: data.name,
      description: data.description,
      longDescription: data.longDescription,
      price: data.price,
      oldPrice: data.oldPrice,
      badge: data.badge,
      limited: data.limited,
      colors: data.colors,
      sizes: data.sizes,
      specs: data.specs,
      categoryId: data.categoryId,
      updatedAt: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw error;

  if (data.removeImageIds?.length) {
    const { error: delErr } = await supabase
      .from("ProductImage")
      .delete()
      .in("id", data.removeImageIds);
    if (delErr) throw delErr;
  }

  if (data.newImageUrls?.length) {
    const { count } = await supabase
      .from("ProductImage")
      .select("*", { count: "exact", head: true })
      .eq("productId", id);
    let order = count || 0;
    for (const url of data.newImageUrls) {
      const { error: imgErr } = await supabase
        .from("ProductImage")
        .insert({ url, order: order++, productId: id });
      if (imgErr) throw imgErr;
    }
  }

  return findProductById(id);
}

export async function deleteProduct(id) {
  const { data: images, error: imgErr } = await supabase
    .from("ProductImage")
    .select("*")
    .eq("productId", id);
  if (imgErr) throw imgErr;

  const { error } = await supabase.from("Product").delete().eq("id", id);
  if (error) throw error;

  return images || [];
}

export async function getImagesByIds(ids) {
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from("ProductImage")
    .select("*")
    .in("id", ids);
  if (error) throw error;
  return data || [];
}
