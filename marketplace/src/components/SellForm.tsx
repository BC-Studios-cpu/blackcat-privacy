"use client";
import { useActionState, useState } from "react";
import { uploadImages } from "@/lib/clientUpload";
import { createListing, updateListing } from "@/app/actions";
import { CATEGORIES, CONDITIONS, SIZES } from "@/lib/config";
import SubmitButton from "./SubmitButton";

export type EditableListing = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  brand: string | null;
  size: string | null;
  condition: string;
  color: string | null;
  sku: string | null;
  quantity: number;
  images: { id: string; url: string }[];
};

export default function SellForm({ listing }: { listing?: EditableListing }) {
  const [state, action] = useActionState(listing ? updateListing : createListing, undefined);
  const [uploaded, setUploaded] = useState<string[]>([]);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function onFiles(list: FileList | null) {
    const files = Array.from(list ?? []).slice(0, 20 - uploaded.length);
    if (!files.length) return;
    setUploadError(null);
    setUploading({ done: 0, total: files.length });
    try {
      const urls = await uploadImages(files, (done) => setUploading({ done, total: files.length }));
      setUploaded((u) => [...u, ...urls]);
    } catch (e) {
      setUploadError((e as Error).message);
    } finally {
      setUploading(null);
    }
  }
  const priceDefault = listing ? (listing.price / 100).toFixed(2).replace(".", ",") : "";

  return (
    <form action={action} className="space-y-6">
      {listing && <input type="hidden" name="id" value={listing.id} />}
      <section className="card p-6">
        {listing && listing.images.length > 0 && (
          <div className="mb-4">
            <p className="mb-2 text-sm text-neutral-600">Fotos zum Entfernen anklicken:</p>
            <div className="grid grid-cols-5 gap-2">
              {listing.images.map((img) => (
                <label key={img.id} className="relative cursor-pointer">
                  <input type="checkbox" name="removeImage" value={img.id} className="peer sr-only" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" className="aspect-square rounded object-cover peer-checked:opacity-30" />
                  <span className="absolute inset-0 hidden items-center justify-center text-2xl font-bold text-brand-600 peer-checked:flex">✕</span>
                </label>
              ))}
            </div>
          </div>
        )}
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-neutral-300 px-4 py-10 text-center hover:border-brand-600">
          <span className="btn-outline pointer-events-none">+ Fotos {listing ? "hinzufügen" : "hochladen"}</span>
          <span className="mt-2 text-xs text-neutral-500">Bis zu 20 Fotos · JPG, PNG oder WebP · max. 8 MB</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            disabled={Boolean(uploading)}
            onChange={(e) => {
              onFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        {uploading && <p className="mt-3 text-sm text-neutral-600">Lade Fotos hoch … {uploading.done}/{uploading.total}</p>}
        {uploadError && <p className="mt-3 text-sm text-brand-700">{uploadError}</p>}
        {uploaded.length > 0 && (
          <div className="mt-4 grid grid-cols-5 gap-2">
            {uploaded.map((src) => (
              <div key={src} className="relative">
                <input type="hidden" name="imageUrl" value={src} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="aspect-square rounded object-cover" />
                <button
                  type="button"
                  onClick={() => setUploaded((u) => u.filter((x) => x !== src))}
                  className="absolute right-1 top-1 rounded-full bg-white/90 px-1.5 text-xs font-bold text-brand-600"
                  aria-label="Foto entfernen"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card space-y-4 p-6">
        <div><label className="label">Titel</label><input name="title" required maxLength={80} defaultValue={listing?.title} placeholder="z. B. Nike Air Max 90, Gr. 42" className="input" /></div>
        <div><label className="label">Beschreibung</label><textarea name="description" required rows={4} defaultValue={listing?.description} placeholder="z. B. nur wenige Male getragen, Größe fällt normal aus" className="input" /></div>
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <div>
          <label className="label">Kategorie</label>
          <select name="category" required className="input" defaultValue={listing?.category ?? ""}>
            <option value="" disabled>Auswählen</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
          </select>
        </div>
        <div><label className="label">Marke</label><input name="brand" defaultValue={listing?.brand ?? ""} className="input" placeholder="z. B. Nike" /></div>
        <div>
          <label className="label">Größe</label>
          <select name="size" className="input" defaultValue={listing?.size ?? ""}>
            <option value="">–</option>
            {SIZES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Zustand</label>
          <select name="condition" required className="input" defaultValue={listing?.condition ?? ""}>
            <option value="" disabled>Auswählen</option>
            {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div><label className="label">Farbe</label><input name="color" defaultValue={listing?.color ?? ""} className="input" placeholder="z. B. Schwarz" /></div>
        <div>
          <label className="label">Preis (€)</label>
          <input name="price" required inputMode="decimal" defaultValue={priceDefault} placeholder="0,00" className="input" />
        </div>
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <div className="sm:col-span-2 text-sm font-medium">Für Reseller</div>
        <div>
          <label className="label">Stückzahl</label>
          <input name="quantity" type="number" min={1} max={999} defaultValue={listing?.quantity ?? 1} className="input" />
          <p className="mt-1 text-xs text-neutral-500">Mehrere gleiche Artikel? Einmal einstellen, mehrfach verkaufen.</p>
        </div>
        <div>
          <label className="label">Eigene Artikelnummer (SKU)</label>
          <input name="sku" defaultValue={listing?.sku ?? ""} maxLength={40} className="input" placeholder="optional, nur für dich sichtbar" />
        </div>
      </section>

      {state?.error && <p className="whitespace-pre-line rounded-md bg-brand-50 p-3 text-sm text-brand-700">{state.error}</p>}
      <div className="flex justify-end">
        <SubmitButton className="btn-primary px-8" pendingText="Wird gespeichert…" disabled={Boolean(uploading)}>
          {listing ? "Speichern" : "Hochladen"}
        </SubmitButton>
      </div>
    </form>
  );
}
