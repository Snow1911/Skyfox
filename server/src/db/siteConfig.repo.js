import { sql } from "./connection.js";

export async function getSiteConfig() {
  const { rows } = await sql`SELECT * FROM "SiteConfig" WHERE id = 1`;
  return rows[0] ?? { id: 1, heroVideoUrl: null };
}

export async function setHeroVideoUrl(url) {
  const { rows } = await sql`
    INSERT INTO "SiteConfig" (id, "heroVideoUrl") VALUES (1, ${url})
    ON CONFLICT (id) DO UPDATE SET "heroVideoUrl" = EXCLUDED."heroVideoUrl"
    RETURNING *
  `;
  return rows[0];
}

export async function listReels() {
  const { rows } = await sql`SELECT * FROM "Reel" ORDER BY slot ASC`;
  return rows;
}

export async function findReelBySlot(slot) {
  const { rows } = await sql`SELECT * FROM "Reel" WHERE slot = ${slot}`;
  return rows[0] ?? null;
}

export async function upsertReel(slot, name, videoUrl) {
  const existing = await findReelBySlot(slot);
  const finalName = name !== undefined ? name : existing?.name ?? `Reel ${slot + 1}`;
  const finalVideo = videoUrl !== undefined ? videoUrl : existing?.videoUrl ?? null;
  const { rows } = await sql`
    INSERT INTO "Reel" (slot, name, "videoUrl") VALUES (${slot}, ${finalName}, ${finalVideo})
    ON CONFLICT (slot) DO UPDATE SET name = EXCLUDED.name, "videoUrl" = EXCLUDED."videoUrl"
    RETURNING *
  `;
  return rows[0];
}
