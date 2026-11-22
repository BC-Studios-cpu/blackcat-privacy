"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { bulkUpdatePrices } from "@/app/actions";
import SubmitButton from "./SubmitButton";

export type Row = {
  id: string; title: string; price: string; quantity: number; sku: string | null;
  views: number; favs: number; status: string; image?: string;
};

export default function BulkPriceForm({ rows }: { rows: Row[] }) {
  const [state, action] = useActionState(bulkUpdatePrices, undefined);
  const [selected, setSelected] = useState<string[]>([]);
  const active = rows.filter((r) => r.status === "ACTIVE");
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <form action={action} className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 rounded-md bg-neutral-50 p-3 text-sm">
        <span className="font-medium">{selected.length} ausgewählt</span>
        <button type="button" className="btn-ghost px-2 py-1" onClick={() => setSelected(selected.length ? [] : active.map((r) => r.id))}>
          {selected.length ? "Auswahl aufheben" : "Alle aktiven auswählen"}
        </button>
        <span className="ml-auto" />
        <select name="mode" className="input w-auto py-1">
          <option value="percent">Rabatt in %</option>
          <option value="fixed">Neuer Preis in €</option>
        </select>
        <input name="value" inputMode="decimal" placeholder="z. B. 20" className="input w-24 py-1" />
        <SubmitButton className="btn-primary py-1" pendingText="…">Preise anwenden</SubmitButton>
      </div>
      {state?.error && <p className="text-sm text-brand-700">{state.error}</p>}
      {state?.ok && <p className="text-sm text-green-700">{state.ok}</p>}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-left text-xs text-neutral-500">
            <tr className="border-b border-neutral-200">
              <th className="w-8 py-2" />
              <th className="py-2">Artikel</th>
              <th className="py-2">SKU</th>
              <th className="py-2 text-right">Preis</th>
              <th className="py-2 text-right">Bestand</th>
              <th className="py-2 text-right">Aufrufe</th>
              <th className="py-2 text-right">Favoriten</th>
              <th className="py-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-neutral-100">
                <td className="py-2">
                  {r.status === "ACTIVE" && (
                    <input type="checkbox" name="ids" value={r.id} checked={selected.includes(r.id)} onChange={() => toggle(r.id)} className="accent-brand-600" />
                  )}
                </td>
                <td className="py-2">
                  <Link href={`/items/${r.id}`} className="flex items-center gap-2 hover:underline">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {r.image && <img src={r.image} alt="" className="h-10 w-8 rounded object-cover" />}
                    <span className="max-w-[220px] truncate">{r.title}</span>
                  </Link>
                </td>
                <td className="py-2 text-neutral-500">{r.sku ?? "–"}</td>
                <td className="py-2 text-right">{r.price}</td>
                <td className={`py-2 text-right ${r.quantity === 0 ? "text-brand-600" : ""}`}>{r.quantity}</td>
                <td className="py-2 text-right">{r.views}</td>
                <td className="py-2 text-right">{r.favs}</td>
                <td className="py-2 text-right text-xs">
                  {{ ACTIVE: "Aktiv", RESERVED: "Reserviert", SOLD: "Ausverkauft" }[r.status] ?? r.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </form>
  );
}
