import "server-only";
import type Stripe from "stripe";
import { db } from "./db";
import { stripe, stripeEnabled } from "./stripe";
import { finalSellerPayout } from "./fees";
import {
  AUTO_COMPLETE_DAYS,
  TRUSTED_AUTO_COMPLETE_DAYS,
  TRUSTED_MIN_RATING,
  TRUSTED_MIN_SALES,
} from "./config";

/**
 * Reserviert ein Stück eines Artikels. Gibt false zurück, wenn nichts mehr da ist.
 * Atomar: verhindert Überverkauf, auch bei gleichzeitigen Käufen.
 */
export async function reserveUnit(listingId: string) {
  const res = await db.listing.updateMany({
    where: { id: listingId, status: "ACTIVE", quantity: { gt: 0 } },
    data: { quantity: { decrement: 1 } },
  });
  if (res.count === 0) return false;
  await db.listing.updateMany({ where: { id: listingId, quantity: 0, status: "ACTIVE" }, data: { status: "RESERVED" } });
  return true;
}

/** Gibt ein reserviertes Stück wieder frei (Abbruch / Erstattung). */
async function releaseUnit(listingId: string) {
  await db.listing.updateMany({
    where: { id: listingId, status: { in: ["ACTIVE", "RESERVED", "SOLD"] } },
    data: { quantity: { increment: 1 }, status: "ACTIVE" },
  });
}

/** Zahlung eingegangen: Bestellung bezahlt. Ausverkaufte Artikel werden als verkauft markiert. */
export async function markOrderPaid(
  orderId: string,
  info: { paymentIntentId?: string | null; chargeId?: string | null; feeCents?: number | null } = {},
) {
  const updated = await db.order.updateMany({
    where: { id: orderId, status: "PENDING_PAYMENT" },
    data: {
      status: "PAID",
      paidAt: new Date(),
      stripePaymentIntentId: info.paymentIntentId ?? undefined,
      stripeChargeId: info.chargeId ?? undefined,
      paymentCostActual: info.feeCents ?? undefined,
    },
  });
  if (updated.count === 0) return;
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return;
  const pendingOthers = await db.order.count({ where: { listingId: order.listingId, status: "PENDING_PAYMENT" } });
  if (pendingOthers === 0) {
    await db.listing.updateMany({ where: { id: order.listingId, quantity: 0 }, data: { status: "SOLD" } });
  }
}

/** Liest die tatsächliche Stripe-Gebühr einer Zahlung aus. */
export async function stripeFeeForCharge(chargeId: string): Promise<number | null> {
  try {
    const charge = await stripe().charges.retrieve(chargeId, { expand: ["balance_transaction"] });
    const bt = charge.balance_transaction as Stripe.BalanceTransaction | null;
    return bt && typeof bt === "object" ? bt.fee : null;
  } catch {
    return null;
  }
}

/** Checkout abgebrochen/abgelaufen: Reservierung aufheben. */
export async function cancelPendingOrder(orderId: string) {
  const res = await db.order.updateMany({ where: { id: orderId, status: "PENDING_PAYMENT" }, data: { status: "CANCELLED" } });
  if (res.count === 0) return;
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (order) await releaseUnit(order.listingId);
}

/**
 * Käufer hat Erhalt bestätigt (oder Frist abgelaufen):
 * Geld wird an das Stripe-Konto des Verkäufers überwiesen.
 */
export async function completeOrder(orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { seller: true } });
  if (!order || order.status !== "SHIPPED") return { ok: false, error: "Bestellung ist nicht im Status „Versendet“." };

  // Falls die Gebühr beim Bezahlen noch nicht feststand, jetzt nachladen
  let actual = order.paymentCostActual;
  if (stripeEnabled && actual == null && order.stripeChargeId) actual = await stripeFeeForCharge(order.stripeChargeId);
  const payout = finalSellerPayout({ ...order, paymentCostActual: actual });

  let transferId: string | null = null;
  if (stripeEnabled) {
    if (!order.seller.stripeAccountId) return { ok: false, error: "Verkäufer hat kein Auszahlungskonto." };
    const transfer = await stripe().transfers.create(
      {
        amount: payout,
        currency: "eur",
        destination: order.seller.stripeAccountId,
        transfer_group: order.id,
        ...(order.stripeChargeId ? { source_transaction: order.stripeChargeId } : {}),
        metadata: { orderId: order.id },
      },
      { idempotencyKey: `transfer-${order.id}` },
    );
    transferId = transfer.id;
  }

  await db.order.update({
    where: { id: order.id },
    data: {
      status: "COMPLETED",
      completedAt: new Date(),
      stripeTransferId: transferId,
      paymentCostActual: actual,
      sellerPayout: payout,
      sellerFee: order.itemPrice + order.shippingFee - payout,
    },
  });
  return { ok: true as const };
}

/** Erstattung an den Käufer (z. B. nach Problemklärung durch Admin). */
export async function refundOrder(orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || !["PAID", "SHIPPED", "DISPUTED"].includes(order.status)) return;
  if (stripeEnabled && order.stripePaymentIntentId) {
    await stripe().refunds.create({ payment_intent: order.stripePaymentIntentId }, { idempotencyKey: `refund-${order.id}` });
  }
  await db.order.update({ where: { id: order.id }, data: { status: "REFUNDED" } });
  await releaseUnit(order.listingId);
}

/** Ist der Verkäufer ein „vertrauenswürdiger Reseller“ (schnellere Auszahlung)? */
export async function isTrustedSeller(userId: string) {
  const [sales, rating, disputes] = await Promise.all([
    db.order.count({ where: { sellerId: userId, status: "COMPLETED" } }),
    db.review.aggregate({ where: { targetId: userId }, _avg: { rating: true } }),
    db.order.count({ where: { sellerId: userId, status: "DISPUTED" } }),
  ]);
  return sales >= TRUSTED_MIN_SALES && (rating._avg.rating ?? 0) >= TRUSTED_MIN_RATING && disputes === 0;
}

export async function autoCompleteDays(sellerId: string) {
  return (await isTrustedSeller(sellerId)) ? TRUSTED_AUTO_COMPLETE_DAYS : AUTO_COMPLETE_DAYS;
}
