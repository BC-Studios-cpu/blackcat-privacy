import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { stripe, stripeEnabled } from "@/lib/stripe";
import { cancelPendingOrder, markOrderPaid, stripeFeeForCharge } from "@/lib/orders";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!stripeEnabled || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Stripe nicht konfiguriert" }, { status: 400 });
  }
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(body, sig!, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Ungültige Signatur" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;
      // Bei SEPA-Lastschrift ist die Zahlung erst später bestätigt.
      if (!orderId || session.payment_status !== "paid") break;
      const piId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
      let chargeId: string | null = null;
      if (piId) {
        const pi = await stripe().paymentIntents.retrieve(piId);
        chargeId = typeof pi.latest_charge === "string" ? pi.latest_charge : pi.latest_charge?.id ?? null;
      }
      const feeCents = chargeId ? await stripeFeeForCharge(chargeId) : null;
      await markOrderPaid(orderId, { paymentIntentId: piId, chargeId, feeCents });
      break;
    }
    case "checkout.session.expired":
    case "checkout.session.async_payment_failed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.metadata?.orderId) await cancelPendingOrder(session.metadata.orderId);
      break;
    }
    case "account.updated": {
      const account = event.data.object as Stripe.Account;
      await db.user.updateMany({
        where: { stripeAccountId: account.id },
        data: { payoutsEnabled: Boolean(account.charges_enabled || account.payouts_enabled) && account.details_submitted === true },
      });
      break;
    }
  }
  return NextResponse.json({ received: true });
}
