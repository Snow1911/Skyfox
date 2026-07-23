import { supabase } from "./connection.js";

export async function listReviews() {
  const { data, error } = await supabase
    .from("Review")
    .select("*")
    .order("id", { ascending: true });
  if (error) throw error;
  return data;
}

export async function createReview(text, name, city) {
  const { data, error } = await supabase
    .from("Review")
    .insert({ text, name, city })
    .select();
  if (error) throw error;
  return data[0];
}

export async function updateReview(id, text, name, city) {
  const { data, error } = await supabase
    .from("Review")
    .update({ text, name, city })
    .eq("id", id)
    .select();
  if (error) throw error;
  return data[0];
}

export async function deleteReview(id) {
  const { error } = await supabase.from("Review").delete().eq("id", id);
  if (error) throw error;
}
