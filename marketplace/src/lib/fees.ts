// ─────────────────────────────────────────────────────────────────────────────
// Gebührenmodell
//
//   • Die Plattform verdient IMMER genau 1 % des Artikelpreises – nie mehr.
//   • Dazu kommen die echten Kosten des Zahlungsanbieters (Stripe/PayPal/Klarna).
//   • Plattformgebühr + Zahlungskosten werden 50:50 zwischen Käufer und
//     Verkäufer geteilt.
//
// Die Sätze unten sind Schätzwerte für Deutschland (Stand: Stripe-Preisseite).
// Bitte mit den Konditionen in deinem Stripe-Dashboard abgleichen.
// Abgerechnet wird beim Auszahlen mit der TATSÄCHLICHEN Stripe-Gebühr, sodass
// bei dir immer exakt 1 % hängen bleiben.
// ─────────────────────────────────────────────────────────────────────────────

export const PLATFORM_FEE_RATE = 0.01;
export const SHIPPING_FEE_CENTS = 499;

export const PAYMENT_METHODS = {
  card: {
    label: "Karte, Apple Pay oder Google Pay",
    short: "Karte / Apple Pay",
    rate: 0.015, // EWR-Standardkarten 1,5 % + 0,25 €
    fixed: 25,
    stripeType: "card",
  },
  paypal: {
    label: "PayPal",
    short: "PayPal",
    rate: 0.0319, // PayPal-Gebühr + Stripe-Aufschlag (Schätzung)
    fixed: 45,
    stripeType: "paypal",
  },
  klarna: {
    label: "Klarna (Rechnung, Ratenkauf, Sofort)",
    short: "Klarna",
    rate: 0.0299, // ab 2,99 % + 0,35 €
    fixed: 35,
    stripeType: "klarna",
  },
} as const;

export type PaymentMethod = keyof typeof PAYMENT_METHODS;
export const PAYMENT_METHOD_KEYS = Object.keys(PAYMENT_METHODS) as PaymentMethod[];

export function isPaymentMethod(v: unknown): v is PaymentMethod {
  return typeof v === "string" && v in PAYMENT_METHODS;
}

export function calcOrder(priceCents: number, method: PaymentMethod = "card") {
  const { rate, fixed } = PAYMENT_METHODS[method];
  const goods = priceCents + SHIPPING_FEE_CENTS;
  const platformFee = Math.round(priceCents * PLATFORM_FEE_RATE);
  // Käuferanteil b = Hälfte von (Plattformgebühr + Zahlungskosten),
  // wobei die Zahlungskosten auf den Gesamtbetrag (inkl. b) anfallen:
  //   b = (platform + rate·(goods + b) + fixed) / 2   →   nach b aufgelöst:
  const buyerFee = Math.ceil((platformFee + rate * goods + fixed) / (2 - rate));
  const total = goods + buyerFee;
  const paymentCostEstimate = Math.round(rate * total + fixed);
  const sellerFee = Math.max(0, platformFee + paymentCostEstimate - buyerFee);
  return {
    itemPrice: priceCents,
    shippingFee: SHIPPING_FEE_CENTS,
    paymentMethod: method,
    platformFee,
    paymentCostEstimate,
    buyerFee,
    sellerFee,
    sellerPayout: goods - sellerFee,
    total,
  };
}

/** Endabrechnung mit der tatsächlichen Stripe-Gebühr: Verkäufer trägt den Rest. */
export function finalSellerPayout(o: {
  itemPrice: number; shippingFee: number; platformFee: number; buyerFee: number;
  paymentCostEstimate: number; paymentCostActual: number | null;
}) {
  const cost = o.paymentCostActual ?? o.paymentCostEstimate;
  const sellerFee = Math.max(0, o.platformFee + cost - o.buyerFee);
  return o.itemPrice + o.shippingFee - sellerFee;
}

/** Günstigster Endpreis für den Käufer (für die Anzeige „ab …“). */
export function cheapestTotal(priceCents: number) {
  return Math.min(...PAYMENT_METHOD_KEYS.map((m) => calcOrder(priceCents, m).total));
}
