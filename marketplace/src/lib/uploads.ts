import "server-only";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";
import { createClient } from "@supabase/supabase-js";

// Bildspeicher:
//  • Mit Supabase-Variablen → Browser lädt Bilder DIREKT zu Supabase Storage hoch
//    (nötig auf Vercel, weil dort Anfragen max. ~4,5 MB groß sein dürfen).
//  • Ohne → lokaler Ordner ./uploads (Entwicklung / eigener Server).
export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const BUCKET = process.env.SUPABASE_BUCKET || "listing-images";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseStorageEnabled = Boolean(SUPABASE_URL && SERVICE_KEY);

export const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

function newName(ext: string) {
  return `${randomBytes(12).toString("hex")}.${ext}`;
}

/** Signierte Upload-URL für den direkten Browser-Upload zu Supabase. */
export async function createSignedUpload(contentType: string) {
  const ext = ALLOWED_TYPES[contentType];
  if (!ext) throw new Error("Nur JPG, PNG oder WebP erlaubt.");
  const admin = createClient(SUPABASE_URL!, SERVICE_KEY!, { auth: { persistSession: false } });
  const name = newName(ext);
  const { data, error } = await admin.storage.from(BUCKET).createSignedUploadUrl(name);
  if (error || !data) throw new Error("Upload konnte nicht vorbereitet werden.");
  return {
    bucket: BUCKET,
    path: data.path,
    token: data.token,
    publicUrl: `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${data.path}`,
  };
}

/** Lokale Speicherung (nur ohne Supabase). */
export async function saveLocalImage(file: File): Promise<string> {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) throw new Error("Nur JPG, PNG oder WebP erlaubt.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Bild ist größer als 8 MB.");
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = newName(ext);
  await writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/api/uploads/${name}`;
}

/** Nur Bild-URLs aus unserem eigenen Speicher akzeptieren. */
export function isOwnImageUrl(url: string) {
  if (/^\/api\/uploads\/[a-f0-9]{24}\.(jpg|png|webp)$/.test(url)) return true;
  if (!SUPABASE_URL) return false;
  const prefix = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`;
  return url.startsWith(prefix) && /^[a-f0-9]{24}\.(jpg|png|webp)$/.test(url.slice(prefix.length));
}
