"use client";
import { useActionState, useState, startTransition } from "react";
import { bulkImport } from "@/app/actions";
import { uploadImages } from "@/lib/clientUpload";

export default function BulkForm() {
  const [state, action, pending] = useActionState(bulkImport, undefined);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const csv = form.get("csv");
    const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
    if (!(csv instanceof File) || csv.size === 0) return setError("Bitte eine CSV-Datei auswählen.");
    if (files.length === 0) return setError("Bitte die Fotos auswählen.");
    if (files.length > 1000) return setError("Maximal 1000 Fotos pro Import.");

    try {
      setProgress(`Lade Fotos hoch … 0/${files.length}`);
      const urls = await uploadImages(files, (d) => setProgress(`Lade Fotos hoch … ${d}/${files.length}`));
      const map: Record<string, string> = {};
      files.forEach((f, i) => (map[f.name] = urls[i]));
      const fd = new FormData();
      fd.append("csv", csv);
      fd.append("imageMap", JSON.stringify(map));
      setProgress("Artikel werden angelegt …");
      startTransition(() => action(fd));
    } catch (err) {
      setError((err as Error).message);
      setProgress(null);
    }
  }

  const busy = pending || (progress !== null && !state && !error);
  return (
    <form onSubmit={onSubmit} className="card space-y-5 p-6">
      <div>
        <label className="label">1. CSV-Datei mit deinen Artikeln</label>
        <input type="file" name="csv" accept=".csv,text/csv" required className="input" />
      </div>
      <div>
        <label className="label">2. Alle Fotos (Dateinamen wie in der Spalte „bilder“)</label>
        <input type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple required className="input" />
      </div>
      {(error || state?.error) && (
        <p className="whitespace-pre-line rounded-md bg-brand-50 p-3 text-sm text-brand-700">{error || state?.error}</p>
      )}
      {busy && progress && <p className="text-sm text-neutral-600">{progress}</p>}
      <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? "Bitte warten…" : "Importieren"}</button>
    </form>
  );
}
