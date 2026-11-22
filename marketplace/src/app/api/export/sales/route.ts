import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ORDER_STATUS_LABEL } from "@/lib/format";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/fees";

// Verkäufe als CSV (für Buchhaltung / Steuerberater), öffnet sich in Excel
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response("Bitte einloggen.", { status: 401 });
  const orders = await db.order.findMany({
    where: { sellerId: user.id, status: { notIn: ["PENDING_PAYMENT", "CANCELLED"] } },
    include: { listing: true, buyer: { select: { name: true } } },
    orderBy: { createdAt: "asc" },
  });
  const eur = (c: number) => (c / 100).toFixed(2).replace(".", ",");
  const esc = (v: string) => (/[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const lines = [
    ["Datum", "Bestellnr.", "Artikel", "SKU", "Käufer", "Status", "Zahlungsart", "Artikelpreis", "Versand", "Deine Gebühr", "Auszahlung"].join(";"),
    ...orders.map((o) =>
      [
        (o.paidAt ?? o.createdAt).toLocaleDateString("de-DE"),
        o.id,
        o.listing.title,
        o.listing.sku ?? "",
        o.buyer.name,
        ORDER_STATUS_LABEL[o.status] ?? o.status,
        PAYMENT_METHODS[o.paymentMethod as PaymentMethod]?.short ?? o.paymentMethod,
        eur(o.itemPrice),
        eur(o.shippingFee),
        eur(o.sellerFee),
        eur(o.sellerPayout),
      ].map((v) => esc(String(v))).join(";"),
    ),
  ];
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="verkaeufe-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
