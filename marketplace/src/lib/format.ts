const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

export function formatPrice(cents: number) {
  return eur.format(cents / 100);
}

export function parsePriceToCents(input: string): number | null {
  const cleaned = input.replace(/\s|€/g, "").replace(/\./g, "").replace(",", ".");
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value * 100);
}

export function timeAgo(date: Date) {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return "gerade eben";
  const m = Math.floor(s / 60);
  if (m < 60) return `vor ${m} Min.`;
  const h = Math.floor(m / 60);
  if (h < 24) return `vor ${h} Std.`;
  const d = Math.floor(h / 24);
  if (d < 30) return d === 1 ? "vor 1 Tag" : `vor ${d} Tagen`;
  return date.toLocaleDateString("de-DE");
}

export const ORDER_STATUS_LABEL: Record<string, string> = {
  PENDING_PAYMENT: "Warte auf Zahlung",
  PAID: "Bezahlt – wartet auf Versand",
  SHIPPED: "Versendet",
  COMPLETED: "Abgeschlossen",
  DISPUTED: "Problem gemeldet",
  REFUNDED: "Erstattet",
  CANCELLED: "Storniert",
};
