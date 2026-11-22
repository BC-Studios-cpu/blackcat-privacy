import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createSignedUpload, saveLocalImage, supabaseStorageEnabled } from "@/lib/uploads";

// POST mit JSON {contentType}  → signierte Supabase-Upload-URL (Produktion)
// POST mit multipart "file"    → lokale Speicherung (nur Entwicklung ohne Supabase)
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Bitte einloggen." }, { status: 401 });

  try {
    if (supabaseStorageEnabled) {
      const { contentType } = await req.json();
      return NextResponse.json({ mode: "supabase", ...(await createSignedUpload(String(contentType))) });
    }
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Keine Datei." }, { status: 400 });
    return NextResponse.json({ mode: "local", publicUrl: await saveLocalImage(file) });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}

export async function GET() {
  return NextResponse.json({ mode: supabaseStorageEnabled ? "supabase" : "local" });
}
