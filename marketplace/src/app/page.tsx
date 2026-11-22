import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { CATEGORIES, CONDITIONS, categoryLabel } from "@/lib/config";
import { cardInclude, favoriteIds } from "@/lib/queries";
import ListingCard from "@/components/ListingCard";

type SP = Promise<{ q?: string; cat?: string; cond?: string; min?: string; max?: string; sort?: string; pro?: string }>;

export default async function Home({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const user = await getCurrentUser();

  const where: Prisma.ListingWhereInput = { status: "ACTIVE", seller: { vacationMode: false } };
  if (sp.q) {
    const q = { contains: sp.q, mode: "insensitive" as const };
    where.OR = [{ title: q }, { brand: q }, { description: q }];
  }
  if (sp.cat) where.category = sp.cat;
  if (sp.cond) where.condition = sp.cond;
  if (sp.pro === "1") where.seller = { vacationMode: false, isBusiness: true };
  const min = Number(sp.min), max = Number(sp.max);
  if (min || max) where.price = { ...(min ? { gte: min * 100 } : {}), ...(max ? { lte: max * 100 } : {}) };

  const orderBy: Prisma.ListingOrderByWithRelationInput =
    sp.sort === "price_asc" ? { price: "asc" } : sp.sort === "price_desc" ? { price: "desc" } : { createdAt: "desc" };

  const [listings, favs] = await Promise.all([
    db.listing.findMany({ where, orderBy, include: cardInclude, take: 60 }),
    favoriteIds(user?.id),
  ]);
  const filtered = Boolean(sp.q || sp.cat || sp.cond || sp.min || sp.max || sp.pro);

  return (
    <>
      {!filtered && (
        <section className="relative overflow-hidden bg-gradient-to-br from-brand-600 via-brand-600 to-brand-800">
          <div className="container-page relative flex min-h-[320px] items-center py-10">
            <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10" />
            <div className="absolute -bottom-32 right-40 h-72 w-72 rounded-full bg-white/5" />
            <div className="relative max-w-sm rounded-lg bg-white p-6 shadow-xl">
              <h1 className="text-2xl font-semibold leading-snug">Verkaufe alles, was man anziehen kann.</h1>
              <p className="mt-2 text-sm text-neutral-600">
                Nur <strong className="text-brand-600">1 % Gebühr</strong> – für immer. Fairer Käuferschutz. Gemacht für Reseller.
              </p>
              <Link href="/sell" className="btn-primary mt-5 w-full py-3">Jetzt verkaufen</Link>
              <Link href="/so-funktionierts" className="mt-3 block text-center text-sm text-brand-600 hover:underline">
                Erfahre, wie&apos;s funktioniert
              </Link>
            </div>
          </div>
        </section>
      )}

      <div className="container-page py-8">
        <form className="mb-6 flex flex-wrap items-end gap-2 text-sm">
          {sp.q && <input type="hidden" name="q" value={sp.q} />}
          <select name="cat" defaultValue={sp.cat ?? ""} className="input w-auto">
            <option value="">Alle Kategorien</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
          </select>
          <select name="cond" defaultValue={sp.cond ?? ""} className="input w-auto">
            <option value="">Jeder Zustand</option>
            {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
          </select>
          <input name="min" defaultValue={sp.min} placeholder="Preis von €" className="input w-28" inputMode="numeric" />
          <input name="max" defaultValue={sp.max} placeholder="bis €" className="input w-24" inputMode="numeric" />
          <select name="sort" defaultValue={sp.sort ?? ""} className="input w-auto">
            <option value="">Neueste zuerst</option>
            <option value="price_asc">Preis aufsteigend</option>
            <option value="price_desc">Preis absteigend</option>
          </select>
          <label className="flex items-center gap-2 px-2">
            <input type="checkbox" name="pro" value="1" defaultChecked={sp.pro === "1"} className="accent-brand-600" />
            Nur Pro-Reseller
          </label>
          <button className="btn-primary">Filtern</button>
          {filtered && <Link href="/" className="btn-ghost">Zurücksetzen</Link>}
        </form>

        <h2 className="mb-4 text-xl font-semibold">
          {sp.q ? `Ergebnisse für „${sp.q}“` : sp.cat ? categoryLabel(sp.cat) : "Neu für dich"}
        </h2>

        {listings.length === 0 ? (
          <p className="py-16 text-center text-neutral-500">Keine Artikel gefunden.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {listings.map((l) => <ListingCard key={l.id} listing={l} isFav={favs.has(l.id)} />)}
          </div>
        )}
      </div>
    </>
  );
}
