// Puebla la base de datos con datos de ejemplo.
// Correr con: npm run seed

import "dotenv/config";
import bcrypt from "bcryptjs";
import { upsertAdmin } from "./admin.repo.js";
import { upsertCategory, findCategoryByName } from "./categories.repo.js";
import { upsertCoupon } from "./coupon.repo.js";
import { setHeroVideoUrl, upsertReel } from "./siteConfig.repo.js";
import { supabase } from "./connection.js";

const baseCategorias = ["Smartphones", "Laptops", "Audio", "Wearables", "Accesorios"];

const baseProductos = [
  { n: "AXUS Phone Pro", c: "Smartphones", d: 'OLED 6.7", cámara 200MP, 2 días de batería.',
    long: "El AXUS Phone Pro combina diseño premium con el mayor rendimiento de nuestra línea.",
    p: 1299000, old: 1599000, b: "TOP", limit: true,
    colors: ["#1d1d1f", "#d6d6db", "#0071e3"], sizes: [],
    specs: [["Pantalla", 'OLED 6.7"'], ["Cámara", "200MP"], ["Batería", "2 días"]] },
  { n: "AXUS Book Air", c: "Laptops", d: "Ultraligero con 18h de autonomía.",
    long: "Portátil ultraligero ideal para trabajar donde quieras.",
    p: 2499000, old: 2999000, b: "TOP", limit: false,
    colors: ["#1d1d1f", "#d6d6db"], sizes: [],
    specs: [["Peso", "1.1 kg"], ["Autonomía", "18h"]] },
  { n: "AXUS Buds", c: "Audio", d: "Hi-Fi con cancelación de ruido.",
    long: "Audífonos con sonido Hi-Fi y cancelación activa.",
    p: 499000, old: 649000, b: "NUEVO", limit: true,
    colors: [], sizes: [],
    specs: [["Cancelación", "Activa"], ["Batería", "30h"]] },
  { n: "AXUS Watch", c: "Wearables", d: "Salud en tiempo real, titanio.",
    long: "Reloj con caja de titanio y monitoreo de salud.",
    p: 899000, old: 1099000, b: "PREMIUM", limit: false,
    colors: ["#1d1d1f", "#c9a96a"], sizes: ["40mm", "44mm"],
    specs: [["Material", "Titanio"]] },
  { n: "AXUS Power", c: "Accesorios", d: "20.000mAh, carga 65W.",
    long: "Batería externa con carga rápida 65W.",
    p: 249000, old: 329000, b: "", limit: false,
    colors: [], sizes: [],
    specs: [["Capacidad", "20.000mAh"]] },
];

const baseReviews = [
  { t: "La entrega fue rápida y el producto se veía incluso mejor en persona. Muy buena atención.", n: "Luis", c: "Bogotá" },
  { t: "Me resolvieron mis dudas por WhatsApp y el proceso fue sencillo. Compra cuidada y profesional.", n: "Andrea", c: "Medellín" },
  { t: "AXUS es otro nivel. Productos de lujo a buen precio. Recomendadísimo.", n: "Juan D.", c: "Cali" },
];

async function main() {
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("Define ADMIN_PASSWORD en tu .env antes de correr el seed.");

  const passwordHash = bcrypt.hashSync(password, 12);
  await upsertAdmin(username, passwordHash);

  for (const name of baseCategorias) await upsertCategory(name);

  const { count: productCount } = await supabase
    .from("Product")
    .select("*", { count: "exact", head: true });

  if (productCount === 0) {
    for (const p of baseProductos) {
      const category = await findCategoryByName(p.c);
      const { error } = await supabase.from("Product").insert({
        name: p.n,
        description: p.d,
        longDescription: p.long,
        price: p.p,
        oldPrice: p.old,
        badge: p.b,
        limited: p.limit,
        colors: JSON.stringify(p.colors),
        sizes: JSON.stringify(p.sizes),
        specs: JSON.stringify(p.specs),
        categoryId: category.id,
        updatedAt: new Date().toISOString(),
      });
      if (error) throw error;
    }
  }

  const { count: reviewCount } = await supabase
    .from("Review")
    .select("*", { count: "exact", head: true });

  if (reviewCount === 0) {
    for (const r of baseReviews) {
      const { error } = await supabase
        .from("Review")
        .insert({ text: r.t, name: r.n, city: r.c });
      if (error) throw error;
    }
  }

  await upsertCoupon("AXUS15", 15, true);
  await setHeroVideoUrl(null);

  const reelNames = ["AXUS Phone Pro", "AXUS Book Air", "AXUS Buds"];
  for (let slot = 0; slot < reelNames.length; slot++) {
    await upsertReel(slot, reelNames[slot], null);
  }

  console.log("✅ Seed completo.");
}

main().catch((err) => {
  console.error("❌ Error en seed:", err);
  process.exit(1);
});
