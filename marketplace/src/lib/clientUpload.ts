"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let supa: SupabaseClient | null = null;
function supabase() {
  supa ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });
  return supa;
}

/** Verkleinert Fotos im Browser (max. 1600 px, JPEG) – spart Speicher und Ladezeit. */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1_500_000) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

/** Lädt ein Bild hoch und gibt die öffentliche URL zurück. */
export async function uploadImage(original: File): Promise<string> {
  const file = await shrink(original);
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentType: file.type }),
    });
    const target = await res.json();
    if (!res.ok) throw new Error(target.error || "Upload fehlgeschlagen.");
    const { error } = await supabase().storage.from(target.bucket).uploadToSignedUrl(target.path, target.token, file, {
      contentType: file.type,
    });
    if (error) throw new Error(`Upload fehlgeschlagen: ${error.message}`);
    return target.publicUrl;
  }
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload fehlgeschlagen.");
  return data.publicUrl;
}

/** Mehrere Bilder parallel (max. 4 gleichzeitig) hochladen. */
export async function uploadImages(files: File[], onProgress?: (done: number) => void): Promise<string[]> {
  const out: string[] = new Array(files.length);
  let next = 0, done = 0;
  async function worker() {
    while (next < files.length) {
      const i = next++;
      out[i] = await uploadImage(files[i]);
      onProgress?.(++done);
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, files.length) }, worker));
  return out;
}
