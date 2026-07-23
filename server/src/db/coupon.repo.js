import { supabase } from "./connection.js";

export async function getCoupon() {
  const { data, error } = await supabase
    .from("Coupon")
    .select("*")
    .eq("id", 1)
    .limit(1);
  if (error) throw error;
  return data[0] ?? null;
}

export async function upsertCoupon(code, percent, active) {
  const { data, error } = await supabase
    .from("Coupon")
    .upsert({ id: 1, code, percent, active })
    .select();
  if (error) throw error;
  return data[0];
}
