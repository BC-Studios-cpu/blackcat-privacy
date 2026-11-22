import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { autoCompleteDays, completeOrder } from "@/lib/orders";
import { TRUSTED_AUTO_COMPLETE_DAYS } from "@/lib/config";

// Täglich aufrufen. Auf Vercel automatisch über vercel.json (Vercel sendet
// dabei selbst den Header  Authorization: Bearer <CRON_SECRET>).
// Versendete Bestellungen ohne Problemmeldung werden nach Ablauf der Frist
// abgeschlossen und ausgezahlt (14 Tage, für vertrauenswürdige Reseller 7 Tage).
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const minCutoff = new Date(Date.now() - TRUSTED_AUTO_COMPLETE_DAYS * 86_400_000);
  const candidates = await db.order.findMany({ where: { status: "SHIPPED", shippedAt: { lt: minCutoff } } });
  const results = [];
  for (const o of candidates) {
    const days = await autoCompleteDays(o.sellerId);
    if (o.shippedAt && o.shippedAt.getTime() < Date.now() - days * 86_400_000) {
      results.push({ id: o.id, ...(await completeOrder(o.id)) });
    }
  }
  return NextResponse.json({ completed: results });
}
