import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { isTrustedSeller } from "@/lib/orders";
import { sellerRating } from "@/lib/queries";
import { toggleVacation } from "@/app/actions";
import {
  AUTO_COMPLETE_DAYS, DAC7_MIN_REVENUE_CENTS, DAC7_MIN_SALES,
  TRUSTED_AUTO_COMPLETE_DAYS, TRUSTED_MIN_RATING, TRUSTED_MIN_SALES,
} from "@/lib/config";
import BulkPriceForm from "@/components/BulkPriceForm";
import ProBadge from "@/components/ProBadge";

export const metadata = { title: "Verkäufer-Dashboard" };

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-4">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className="mt-1 text-xl font-semibold">{value}</div>
      {hint && <div className="mt-0.5 text-xs text-neutral-500">{hint}</div>}
    </div>
  );
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ imported?: string }> }) {
  const { imported } = await searchParams;
  const user = await requireUser("/dashboard");
  const yearStart = new Date(new Date().getFullYear(), 0, 1);
  const since30 = new Date(Date.now() - 30 * 86_400_000);

  const [listings, completed, pending, year, last30, rating, trusted, toShip] = await Promise.all([
    db.listing.findMany({
      where: { sellerId: user.id, status: { not: "DELETED" } },
      include: { images: { orderBy: { position: "asc" }, take: 1 }, _count: { select: { favorites: true, orders: { where: { status: { in: ["PAID", "SHIPPED", "COMPLETED"] } } } } } },
      orderBy: { createdAt: "desc" },
    }),
    db.order.aggregate({ where: { sellerId: user.id, status: "COMPLETED" }, _sum: { sellerPayout: true }, _count: true }),
    db.order.aggregate({ where: { sellerId: user.id, status: { in: ["PAID", "SHIPPED", "DISPUTED"] } }, _sum: { sellerPayout: true }, _count: true }),
    db.order.aggregate({ where: { sellerId: user.id, status: { in: ["PAID", "SHIPPED", "COMPLETED"] }, paidAt: { gte: yearStart } }, _sum: { itemPrice: true }, _count: true }),
    db.order.aggregate({ where: { sellerId: user.id, status: { in: ["PAID", "SHIPPED", "COMPLETED"] }, paidAt: { gte: since30 } }, _sum: { itemPrice: true }, _count: true }),
    sellerRating(user.id),
    isTrustedSeller(user.id),
    db.order.count({ where: { sellerId: user.id, status: "PAID" } }),
  ]);

  const views = listings.reduce((a, l) => a + l.viewCount, 0);
  const sold = listings.reduce((a, l) => a + l._count.orders, 0);
  const active = listings.filter((l) => l.status === "ACTIVE");
  const stockValue = active.reduce((a, l) => a + l.price * l.quantity, 0);
  const top = [...listings].sort((a, b) => b._count.orders - a._count.orders || b.viewCount - a.viewCount).slice(0, 5);
  const dac7 = (year._count >= DAC7_MIN_SALES || (year._sum.itemPrice ?? 0) >= DAC7_MIN_REVENUE_CENTS) && (!user.taxId || !user.birthDate);

  return (
    <div className="container-page space-y-8 py-8">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">Verkäufer-Dashboard</h1>
        {user.isBusiness && <ProBadge large />}
        {trusted && <span className="rounded bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">✓ Vertrauenswürdiger Reseller</span>}
        <div className="ml-auto flex flex-wrap gap-2">
          <Link href="/sell" className="btn-primary">+ Artikel</Link>
          <Link href="/sell/bulk" className="btn-outline">Massen-Upload</Link>
          <a href="/api/export/sales" className="btn-outline">⬇ Verkäufe als CSV</a>
        </div>
      </div>

      {imported && <p className="rounded-md bg-green-50 p-3 text-sm text-green-900">{imported} Artikel wurden importiert.</p>}
      {toShip > 0 && (
        <Link href="/orders?tab=verkaeufe" className="block rounded-md border border-brand-200 bg-brand-50 p-3 text-sm text-brand-800">
          📦 {toShip} {toShip === 1 ? "Bestellung wartet" : "Bestellungen warten"} auf Versand →
        </Link>
      )}
      {dac7 && (
        <Link href="/settings#steuer" className="block rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Du hast dieses Jahr {DAC7_MIN_SALES}+ Verkäufe oder über {formatPrice(DAC7_MIN_REVENUE_CENTS)} Umsatz. Wir sind gesetzlich verpflichtet
          (DAC7), Steuer-ID und Geburtsdatum zu erfassen. Bitte hier ergänzen →
        </Link>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Ausgezahlt" value={formatPrice(completed._sum.sellerPayout ?? 0)} hint={`${completed._count} abgeschlossene Verkäufe`} />
        <Stat label="Ausstehend" value={formatPrice(pending._sum.sellerPayout ?? 0)} hint={`${pending._count} offene Bestellungen`} />
        <Stat label="Umsatz letzte 30 Tage" value={formatPrice(last30._sum.itemPrice ?? 0)} hint={`${last30._count} Verkäufe`} />
        <Stat label="Bewertung" value={rating.count ? `${rating.avg.toFixed(1)} ★` : "–"} hint={`${rating.count} Bewertungen`} />
        <Stat label="Aktive Artikel" value={String(active.length)} hint={`Warenwert ${formatPrice(stockValue)}`} />
        <Stat label="Aufrufe gesamt" value={String(views)} />
        <Stat label="Conversion" value={views ? `${((sold / views) * 100).toFixed(1)} %` : "–"} hint="Verkäufe pro Aufruf" />
        <Stat label="Auszahlung nach" value={`${trusted ? TRUSTED_AUTO_COMPLETE_DAYS : AUTO_COMPLETE_DAYS} Tagen`} hint={trusted ? "Schnell-Auszahlung aktiv" : `Schneller ab ${TRUSTED_MIN_SALES} Verkäufen & Ø ${TRUSTED_MIN_RATING} ★`} />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 font-semibold">Bestseller</h2>
          {top.length === 0 ? <p className="text-sm text-neutral-500">Noch keine Daten.</p> : (
            <ol className="space-y-2 text-sm">
              {top.map((l, i) => (
                <li key={l.id} className="flex justify-between gap-2">
                  <Link href={`/items/${l.id}`} className="truncate hover:underline">{i + 1}. {l.title}</Link>
                  <span className="shrink-0 text-neutral-500">{l._count.orders} verkauft · {l.viewCount} Aufrufe</span>
                </li>
              ))}
            </ol>
          )}
        </section>
        <section className="card space-y-3 p-5 text-sm">
          <h2 className="font-semibold">Urlaubsmodus</h2>
          <p className="text-neutral-600">
            Im Urlaubsmodus sind deine Artikel unsichtbar und können nicht gekauft werden. Deine Bewertungen und Statistiken bleiben erhalten.
          </p>
          <form action={toggleVacation}>
            <button className={user.vacationMode ? "btn-primary" : "btn-outline"}>
              {user.vacationMode ? "🌴 Urlaubsmodus beenden" : "Urlaubsmodus aktivieren"}
            </button>
          </form>
          {!user.isBusiness && (
            <p className="border-t border-neutral-100 pt-3 text-neutral-600">
              Verkaufst du gewerblich? <Link href="/settings/business" className="text-brand-600 underline">Pro-Konto einrichten</Link>
            </p>
          )}
        </section>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Meine Artikel ({listings.length})</h2>
        {listings.length === 0 ? (
          <p className="text-sm text-neutral-500">Noch keine Artikel. <Link href="/sell" className="text-brand-600 underline">Jetzt einstellen</Link></p>
        ) : (
          <BulkPriceForm
            rows={listings.map((l) => ({
              id: l.id, title: l.title, price: formatPrice(l.price), quantity: l.quantity, sku: l.sku,
              views: l.viewCount, favs: l._count.favorites, status: l.status, image: l.images[0]?.url,
            }))}
          />
        )}
      </section>
    </div>
  );
}
