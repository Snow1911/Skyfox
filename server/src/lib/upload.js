// Subida de archivos a Supabase Storage.
// En lugar de guardar en disco local (como hacía multer), sube imágenes
// y videos a los buckets de Supabase y devuelve la URL pública.
//
// Los controladores que reciben archivos (productos, hero video, reels)
// leen req.files / req.file desde multer, y upload se encarga de
// convertirlos a URLs de Supabase.

import multer from "multer";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let supabase;
if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey);
}

// Multer sigue siendo útil para parsear multipart/form-data en memoria
// (no guarda en disco). Los archivos se quedan en memoria como buffers.
const storage = multer.memoryStorage();

export const uploadProductImages = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error(`Tipo de archivo no permitido: ${file.mimetype}`));
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
});

export const uploadVideo = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("video/")) {
      return cb(new Error(`Tipo de archivo no permitido: ${file.mimetype}`));
    }
    cb(null, true);
  },
  limits: { fileSize: 60 * 1024 * 1024, files: 1 },
});

// Sube un archivo a Supabase Storage y devuelve la URL pública.
// bucket: "products", "media", etc.
async function uploadToSupabase(file, bucket) {
  if (!supabase) {
    throw new Error("Supabase no está configurado (faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY).");
  }

  const ext = file.originalname.split(".").pop()?.toLowerCase() || "bin";
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  const filePath = `${fileName}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw new Error(`Error al subir archivo a Supabase: ${error.message}`);
  }

  const { data: publicUrl } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return publicUrl.publicUrl;
}

// Para mantener compatibilidad con los controladores actuales que llaman a
// publicUrlFor(req, filePath), creamos una función que recibe el archivo
// de multer en memoria y lo sube a Supabase.
// Después de llamar a upload.array("images"), req.files tiene los archivos
// en memoria con .buffer, .originalname, .mimetype.
//
// Los controladores DEBEN llamar a esta función después de que multer
// procese los archivos, para subirlos a Supabase y obtener las URLs.
export async function uploadProductImagesToSupabase(files) {
  const urls = [];
  for (const file of files || []) {
    const url = await uploadToSupabase(file, "products");
    urls.push(url);
  }
  return urls;
}

export async function uploadVideoToSupabase(file) {
  if (!file) return null;
  return uploadToSupabase(file, "media");
}
