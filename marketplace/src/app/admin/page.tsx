import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatPrice, ORDER_STATUS_LABEL } from "@/lib/format";
import { adminRefund, adminRelease } from "@/app/actions";

export const metadata = { title: "Admin" };

export default async function AdminPage() {
  const user = await requireUser("/admin");
  if (!user.isAdmin) redirect("/");
  const [disputes, stats, revenue] = await Promise.all([
    db.order.findMany({ where: { status: "DISPUTED" }, include: { buyer: true, seller: true, listing: true }, orderBy: { createdAt: "asc" } }),
    db.order.groupBy({ by: ["status"], _count: true }),
    db.order.aggregate({ where: { status: { in: ["PAID", "SHIPPED", "COMPLETED"] } }, _sum: { buyerProtectionFee: true, total: true } }),
  ]);

  return (
    <div className="container-page max-w-4xl space-y-8 py-8">
      <h1 className="text-2xl font-semibold">Admin</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card p-4"><div className="text-xs text-neutral-500">Umsatz (GMV)</div><div className="text-xl font-semibold">{formatPrice(revenue._sum.total ?? 0)}</div></div>
        <div className="card p-4"><div className="text-xs text-neutral-500">Plattform-Einnahmen</div><div className="text-xl font-semibold">{formatPrice(revenue._sum.buyerProtectionFee ?? 0)}</div></div>
        <div className="card p-4 text-xs">
          {stats.map((s) => <div key={s.status} className="flex justify-between"><span>{ORDER_STATUS_LABEL[s.status]}</span><span>{s._count}</span></div>)}
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Offene Problemfälle ({disputes.length})</h2>
        {disputes.length === 0 && <p className="text-sm text-neutral-500">Keine.</p>}
        <ul className="space-y-3">
          {disputes.map((o) => (
            <li key={o.id} className="card space-y-2 p-4 text-sm">
              <div className="flex justify-between">
                <Link href={`/items/${o.listingId}`} className="font-medium hover:underline">{o.listing.title}</Link>
                <span>{formatPrice(o.total)}</span>
              </div>
              <div className="text-neutral-500">Käufer: {o.buyer.name} ({o.buyer.email}) · Verkäufer: {o.seller.name} ({o.seller.email})</div>
              <div className="rounded bg-neutral-50 p-2">{o.disputeReason}</div>
              <div className="flex gap-2">
                <form action={adminRefund}><input type="hidden" name="orderId" value={o.id} /><button className="btn-outline">Käufer erstatten</button></form>
                <form action={adminRelease}><input type="hidden" name="orderId" value={o.id} /><button className="btn-primary">An Verkäufer auszahlen</button></form>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
