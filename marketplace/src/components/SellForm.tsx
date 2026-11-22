"use client";
import { useActionState, useState } from "react";
import { createListing } from "@/app/actions";
import { CATEGORIES, CONDITIONS, SIZES } from "@/lib/config";
import SubmitButton from "./SubmitButton";

export default function SellForm() {
  const [state, action] = useActionState(createListing, undefined);
  const [previews, setPreviews] = useState<string[]>([]);

  return (
    <form action={action} className="space-y-6">
      <section className="card p-6">
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-neutral-300 px-4 py-10 text-center hover:border-brand-600">
          <span className="btn-outline pointer-events-none">+ Fotos hochladen</span>
          <span className="mt-2 text-xs text-neutral-500">Bis zu 10 Fotos · JPG, PNG oder WebP · max. 8 MB</span>
          <input
            type="file"
            name="images"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="sr-only"
            onChange={(e) => setPreviews(Array.from(e.target.files ?? []).slice(0, 10).map((f) => URL.createObjectURL(f)))}
          />
        </label>
        {previews.length > 0 && (
          <div className="mt-4 grid grid-cols-5 gap-2">
            {previews.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className="aspect-square rounded object-cover" />
            ))}
          </div>
        )}
      </section>

      <section className="card space-y-4 p-6">
        <div><label className="label">Titel</label><input name="title" required maxLength={80} placeholder="z. B. Levi's 501 Jeans" className="input" /></div>
        <div><label className="label">Beschreibung</label><textarea name="description" required rows={4} placeholder="z. B. nur wenige Male getragen, Größe fällt normal aus" className="input" /></div>
      </section>

      <section className="card grid gap-4 p-6 sm:grid-cols-2">
        <div>
          <label className="label">Kategorie</label>
          <select name="category" required className="input" defaultValue="">
            <option value="" disabled>Auswählen</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
          </select>
        </div>
        <div><label className="label">Marke</label><input name="brand" className="input" placeholder="z. B. Zara" /></div>
        <div>
          <label className="label">Größe</label>
          <select name="size" className="input" defaultValue="">
            <option value="">–</option>
            {SIZES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Zustand</label>
          <select name="condition" required className="input" defaultValue="">
            <option value="" disabled>Auswählen</option>
            {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div><label className="label">Farbe</label><input name="color" className="input" placeholder="z. B. Schwarz" /></div>
        <div>
          <label className="label">Preis (€)</label>
          <input name="price" required inputMode="decimal" placeholder="0,00" className="input" />
        </div>
      </section>

      {state?.error && <p className="rounded-md bg-brand-50 p-3 text-sm text-brand-700">{state.error}</p>}
      <div className="flex justify-end">
        <SubmitButton className="btn-primary px-8" pendingText="Wird hochgeladen…">Hochladen</SubmitButton>
      </div>
    </form>
  );
}
