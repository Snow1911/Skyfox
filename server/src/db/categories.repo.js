import { supabase } from "./connection.js";

export async function listCategories() {
  const { data, error } = await supabase
    .from("Category")
    .select("*")
    .order("id", { ascending: true });
  if (error) throw error;
  return data;
}

export async function findCategoryByName(name) {
  const { data, error } = await supabase
    .from("Category")
    .select("*")
    .eq("name", name)
    .limit(1);
  if (error) throw error;
  return data[0] ?? null;
}

export async function createCategory(name) {
  const { data, error } = await supabase
    .from("Category")
    .insert({ name })
    .select();
  if (error) throw error;
  return data[0];
}

export async function upsertCategory(name) {
  const existing = await findCategoryByName(name);
  if (existing) return existing;
  return createCategory(name);
}

export async function countProductsInCategory(categoryId) {
  const { count, error } = await supabase
    .from("Product")
    .select("*", { count: "exact", head: true })
    .eq("categoryId", categoryId);
  if (error) throw error;
  return count;
}

export async function deleteCategoryById(id) {
  const { error } = await supabase.from("Category").delete().eq("id", id);
  if (error) throw error;
}
