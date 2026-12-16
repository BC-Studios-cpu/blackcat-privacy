// Deutsche Formatierung: TT.MM.JJJJ, Euro mit Komma
const eurFmt = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
const numFmt = new Intl.NumberFormat("de-DE");
const pctFmt = new Intl.NumberFormat("de-DE", { style: "percent", maximumFractionDigits: 1 });

export const eur = (v: number) => eurFmt.format(v);
export const num = (v: number) => numFmt.format(v);
export const pct = (v: number) => pctFmt.format(v);

const pad = (n: number) => String(n).padStart(2, "0");

export function toDate(d: string | Date): Date {
  if (d instanceof Date) return d;
  // reine Datumsstrings (YYYY-MM-DD) als lokale Zeit interpretieren
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
    const [y, m, day] = d.split("-").map(Number);
    return new Date(y, m - 1, day);
  }
  return new Date(d);
}

/** TT.MM.JJJJ */
export const datum = (d: string | Date) => {
  const x = toDate(d);
  return `${pad(x.getDate())}.${pad(x.getMonth() + 1)}.${x.getFullYear()}`;
};
/** TT.MM. */
export const datumKurz = (d: string | Date) => {
  const x = toDate(d);
  return `${pad(x.getDate())}.${pad(x.getMonth() + 1)}.`;
};
/** HH:MM */
export const uhrzeit = (d: string | Date) => {
  const x = toDate(d);
  return `${pad(x.getHours())}:${pad(x.getMinutes())}`;
};
export const datumZeit = (d: string | Date) => `${datum(d)}, ${uhrzeit(d)} Uhr`;

export const WOCHENTAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
export const WOCHENTAGE_KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

export const wochentag = (d: string | Date) => WOCHENTAGE[toDate(d).getDay()];

/** YYYY-MM-DD in lokaler Zeit */
export const isoDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** lokale ISO-Zeit ohne Zeitzone: YYYY-MM-DDTHH:MM */
export const isoLocal = (d: Date) => `${isoDay(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const startOfWeek = (d: Date) => {
  const x = startOfDay(d);
  const diff = (x.getDay() + 6) % 7; // Montag = 0
  return addDays(x, -diff);
};
export const sameDay = (a: string | Date, b: string | Date) => isoDay(toDate(a)) === isoDay(toDate(b));
export const diffDays = (a: string | Date, b: string | Date) =>
  Math.round((startOfDay(toDate(a)).getTime() - startOfDay(toDate(b)).getTime()) / 86400000);

/** Alter in Jahren */
export const alter = (geb: string) => {
  const g = toDate(geb);
  const t = new Date();
  let a = t.getFullYear() - g.getFullYear();
  if (t.getMonth() < g.getMonth() || (t.getMonth() === g.getMonth() && t.getDate() < g.getDate())) a--;
  return a;
};

/** Eingabe "TT.MM.JJJJ" -> YYYY-MM-DD oder null */
export function parseDatum(s: string): string | null {
  const m = s.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  if (d.getMonth() !== Number(m[2]) - 1) return null;
  return isoDay(d);
}
