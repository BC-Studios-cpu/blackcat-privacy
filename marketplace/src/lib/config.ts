export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "Rotmarkt";

// Alles, was man anziehen kann
export const CATEGORIES = [
  { slug: "damen", label: "Damen", icon: "👗" },
  { slug: "herren", label: "Herren", icon: "👔" },
  { slug: "kinder", label: "Kinder", icon: "🧸" },
  { slug: "schuhe", label: "Schuhe", icon: "👟" },
  { slug: "sneaker", label: "Sneaker", icon: "👟" },
  { slug: "taschen", label: "Taschen", icon: "👜" },
  { slug: "schmuck", label: "Schmuck & Uhren", icon: "💍" },
  { slug: "accessoires", label: "Accessoires", icon: "🧢" },
  { slug: "socken", label: "Socken & Wäsche", icon: "🧦" },
  { slug: "sport", label: "Sportbekleidung", icon: "⚽" },
  { slug: "vintage", label: "Vintage", icon: "🕰️" },
] as const;

export const CONDITIONS = [
  "Neu mit Etikett",
  "Neu ohne Etikett",
  "Sehr gut",
  "Gut",
  "Zufriedenstellend",
] as const;

export const SIZES = [
  "XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL",
  "34", "36", "38", "40", "42", "44", "46",
  "35-38", "39-42", "43-46",
  "Einheitsgröße", "Andere",
] as const;

export function categoryLabel(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}

/** Tage nach Versand, bis eine Bestellung automatisch als erhalten gilt. */
export const AUTO_COMPLETE_DAYS = 14;

/**
 * Schnellere Auszahlung für vertrauenswürdige Reseller:
 * ab TRUSTED_MIN_SALES abgeschlossenen Verkäufen, Ø-Bewertung ≥ TRUSTED_MIN_RATING
 * und ohne offene Problemfälle.
 */
export const TRUSTED_AUTO_COMPLETE_DAYS = 7;
export const TRUSTED_MIN_SALES = 10;
export const TRUSTED_MIN_RATING = 4.5;

/** DAC7 / Plattformen-Steuertransparenzgesetz: Meldepflicht ab diesen Werten pro Kalenderjahr. */
export const DAC7_MIN_SALES = 30;
export const DAC7_MIN_REVENUE_CENTS = 200_000;
