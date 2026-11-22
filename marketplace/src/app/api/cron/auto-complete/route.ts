import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { completeOrder } from "@/lib/orders";
import { AUTO_COMPLETE_DAYS } from "@/lib/config";

// Täglich aufrufen (z. B. Vercel Cron oder externer Cron-Dienst):
//   GET /api/cron/auto-complete   mit Header  Authorization: Bearer <CRON_SECRET>
// Bestellungen, die seit AUTO_COMPLETE_DAYS versendet sind und bei denen der
// Käufer kein Problem gemeldet hat, werden abgeschlossen und ausgezahlt.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const cutoff = new Date(Date.now() - AUTO_COMPLETE_DAYS * 24 * 60 * 60 * 1000);
  const due = await db.order.findMany({ where: { status: "SHIPPED", shippedAt: { lt: cutoff } } });
  const results = [];
  for (const o of due) results.push({ id: o.id, ...(await completeOrder(o.id)) });
  return NextResponse.json({ completed: results });
}
