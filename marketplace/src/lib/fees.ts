// Gebührenmodell (wie bei vielen C2C-Marktplätzen):
// - Verkäufer zahlt keine Gebühr und erhält Artikelpreis + Versand.
// - Käufer zahlt eine "Käuferschutz"-Gebühr: 0,70 € + 5 % des Artikelpreises.
//   Diese Gebühr ist der Umsatz der Plattform.
export const SHIPPING_FEE_CENTS = 499;

export function buyerProtectionFee(priceCents: number) {
  return 70 + Math.round(priceCents * 0.05);
}

export function calcOrder(priceCents: number) {
  const protection = buyerProtectionFee(priceCents);
  const shipping = SHIPPING_FEE_CENTS;
  return {
    itemPrice: priceCents,
    shippingFee: shipping,
    buyerProtectionFee: protection,
    total: priceCents + shipping + protection,
    sellerPayout: priceCents + shipping,
  };
}
