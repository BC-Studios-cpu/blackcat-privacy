import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { cancelPendingOrder } from "@/lib/orders";

export default async function CancelPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order: orderId } = await searchParams;
  const user = await requireUser();
  let listingId: string | null = null;
  if (orderId) {
    const order = await db.order.findUnique({ where: { id: orderId } });
    if (order && order.buyerId === user.id) {
      await cancelPendingOrder(order.id);
      listingId = order.listingId;
    }
  }
  return (
    <div className="container-page py-16 text-center">
      <h1 className="text-xl font-semibold">Zahlung abgebrochen</h1>
      <p className="mt-2 text-neutral-600">Es wurde nichts abgebucht.</p>
      <Link href={listingId ? `/items/${listingId}` : "/"} className="btn-primary mt-6">Zurück zum Artikel</Link>
    </div>
  );
}
