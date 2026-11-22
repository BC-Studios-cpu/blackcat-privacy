import "server-only";
import { db } from "./db";
import { stripe, stripeEnabled } from "./stripe";

/** Zahlung eingegangen: Bestellung bezahlt, Artikel verkauft. */
export async function markOrderPaid(
  orderId: string,
  info: { paymentIntentId?: string | null; chargeId?: string | null } = {},
) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.status !== "PENDING_PAYMENT") return;
  await db.$transaction([
    db.order.update({
      where: { id: orderId },
      data: {
        status: "PAID",
        paidAt: new Date(),
        stripePaymentIntentId: info.paymentIntentId ?? undefined,
        stripeChargeId: info.chargeId ?? undefined,
      },
    }),
    db.listing.update({ where: { id: order.listingId }, data: { status: "SOLD" } }),
    // Andere offene Checkouts für denselben Artikel abbrechen
    db.order.updateMany({
      where: { listingId: order.listingId, status: "PENDING_PAYMENT", id: { not: orderId } },
      data: { status: "CANCELLED" },
    }),
  ]);
}

/** Checkout abgebrochen/abgelaufen: Reservierung aufheben. */
export async function cancelPendingOrder(orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.status !== "PENDING_PAYMENT") return;
  await db.order.update({ where: { id: orderId }, data: { status: "CANCELLED" } });
  await db.listing.updateMany({
    where: { id: order.listingId, status: "RESERVED" },
    data: { status: "ACTIVE" },
  });
}

/**
 * Käufer hat Erhalt bestätigt (oder Frist abgelaufen):
 * Geld wird an das Stripe-Konto des Verkäufers überwiesen.
 */
export async function completeOrder(orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { seller: true } });
  if (!order || order.status !== "SHIPPED") return { ok: false, error: "Bestellung ist nicht im Status „Versendet“." };

  let transferId: string | null = null;
  if (stripeEnabled) {
    if (!order.seller.stripeAccountId) {
      return { ok: false, error: "Verkäufer hat kein Auszahlungskonto." };
    }
    const transfer = await stripe().transfers.create(
      {
        amount: order.itemPrice + order.shippingFee,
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
    data: { status: "COMPLETED", completedAt: new Date(), stripeTransferId: transferId },
  });
  return { ok: true as const };
}

/** Erstattung an den Käufer (z. B. nach Problemklärung durch Admin). */
export async function refundOrder(orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || !["PAID", "SHIPPED", "DISPUTED"].includes(order.status)) return;
  if (stripeEnabled && order.stripePaymentIntentId) {
    await stripe().refunds.create(
      { payment_intent: order.stripePaymentIntentId },
      { idempotencyKey: `refund-${order.id}` },
    );
  }
  await db.order.update({ where: { id: order.id }, data: { status: "REFUNDED" } });
  await db.listing.update({ where: { id: order.listingId }, data: { status: "ACTIVE" } });
}
