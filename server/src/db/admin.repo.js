import { supabase } from "./connection.js";

export async function findAdminByUsername(username) {
  const { data, error } = await supabase
    .from("AdminUser")
    .select("*")
    .eq("username", username)
    .limit(1);
  if (error) throw error;
  return data[0] ?? null;
}

export async function upsertAdmin(username, passwordHash) {
  const { error } = await supabase
    .from("AdminUser")
    .upsert({ username, passwordHash }, { onConflict: "username" });
  if (error) throw error;
}
