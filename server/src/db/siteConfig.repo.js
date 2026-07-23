import { supabase } from "./connection.js";

export async function getSiteConfig() {
  const { data, error } = await supabase
    .from("SiteConfig")
    .select("*")
    .eq("id", 1)
    .limit(1);
  if (error) throw error;
  return data[0] ?? { id: 1, heroVideoUrl: null };
}

export async function setHeroVideoUrl(url) {
  const { data, error } = await supabase
    .from("SiteConfig")
    .upsert({ id: 1, heroVideoUrl: url })
    .select();
  if (error) throw error;
  return data[0];
}

export async function listReels() {
  const { data, error } = await supabase
    .from("Reel")
    .select("*")
    .order("slot", { ascending: true });
  if (error) throw error;
  return data;
}

export async function findReelBySlot(slot) {
  const { data, error } = await supabase
    .from("Reel")
    .select("*")
    .eq("slot", slot)
    .limit(1);
  if (error) throw error;
  return data[0] ?? null;
}

export async function upsertReel(slot, name, videoUrl) {
  const existing = await findReelBySlot(slot);
  const finalName = name !== undefined ? name : existing?.name ?? `Reel ${slot + 1}`;
  const finalVideo = videoUrl !== undefined ? videoUrl : existing?.videoUrl ?? null;
  const { data, error } = await supabase
    .from("Reel")
    .upsert({ slot, name: finalName, videoUrl: finalVideo }, { onConflict: "slot" })
    .select();
  if (error) throw error;
  return data[0];
}
