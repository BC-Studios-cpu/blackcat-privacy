export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "Rotmarkt";

export const CATEGORIES = [
  { slug: "damen", label: "Damen", icon: "👗" },
  { slug: "herren", label: "Herren", icon: "👔" },
  { slug: "kinder", label: "Kinder", icon: "🧸" },
  { slug: "home", label: "Home", icon: "🏠" },
  { slug: "elektronik", label: "Elektronik", icon: "🎧" },
  { slug: "unterhaltung", label: "Unterhaltung", icon: "📚" },
  { slug: "sport", label: "Sport", icon: "⚽" },
] as const;

export const CONDITIONS = [
  "Neu mit Etikett",
  "Neu ohne Etikett",
  "Sehr gut",
  "Gut",
  "Zufriedenstellend",
] as const;

export const SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "Einheitsgröße", "Andere"] as const;

export function categoryLabel(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}

/** Tage nach Versand, bis eine Bestellung automatisch als erhalten gilt. */
export const AUTO_COMPLETE_DAYS = 14;
