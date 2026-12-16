// Aggregationen für Dashboard und Auswertungen
import type { Patient, Termin, Verordnung, WochenKennzahl } from "@/data/types";
import { preis } from "@/data/stammdaten";
import { addDays, isoDay, startOfWeek, toDate, MONATE } from "./format";

/** Diagrammfarben (validiert: Helligkeitsband, Chroma, CVD-Abstand, Kontrast auf Weiß) */
export const CHART = {
  gkv: "#00909A",
  privat: "#C2761B",
  selbst: "#5A6FC0",
  einzel: "#1F6F78", // einzelne Serie
  grid: "#E3E8E8",
  achse: "#5B6B6E",
};

/** Wert eines erbrachten Termins (GKV-Satz für Kassenpatienten, sonst Privatsatz) */
export function terminWert(t: Termin, p?: Patient, vo?: Verordnung): number {
  const code = vo?.heilmittel ?? (t.heilmittel === "Privat" || t.heilmittel === "Erstbefund" ? "KG" : t.heilmittel);
  const pr = preis(code);
  if (!pr) return 0;
  const privat = p?.versicherung !== "GKV";
  let w = privat ? pr.privat : pr.gkv;
  if (vo?.doppelbehandlung) w *= 2;
  return w;
}

export interface MonatsUmsatz {
  key: string; // YYYY-MM
  label: string;
  gkv: number;
  privat: number;
  selbst: number;
  gesamt: number;
}

/** Verteilt Wochenumsätze tageweise (Mo–Fr) auf Kalendermonate und ergänzt die laufende Woche aus erledigten Terminen */
export function monatsUmsaetze(kennzahlen: WochenKennzahl[], laufend?: { gkv: number; privat: number; selbst: number }): MonatsUmsatz[] {
  const map = new Map<string, MonatsUmsatz>();
  const add = (d: Date, gkv: number, privat: number, selbst: number) => {
    const key = isoDay(d).slice(0, 7);
    const m = map.get(key) ?? { key, label: `${MONATE[d.getMonth()]} ${d.getFullYear()}`, gkv: 0, privat: 0, selbst: 0, gesamt: 0 };
    m.gkv += gkv; m.privat += privat; m.selbst += selbst; m.gesamt += gkv + privat + selbst;
    map.set(key, m);
  };
  kennzahlen.forEach((k) => {
    const start = toDate(k.wocheStart);
    for (let i = 0; i < 5; i++) add(addDays(start, i), k.umsatzGkv / 5, k.umsatzPrivat / 5, k.umsatzSelbst / 5);
  });
  if (laufend) add(new Date(), laufend.gkv, laufend.privat, laufend.selbst);
  return [...map.values()].sort((a, b) => a.key.localeCompare(b.key)).map((m) => ({
    ...m, gkv: Math.round(m.gkv), privat: Math.round(m.privat), selbst: Math.round(m.selbst), gesamt: Math.round(m.gesamt),
  }));
}

/** Umsatz der laufenden Woche aus erledigten Terminen */
export function laufendeWoche(termine: Termin[], patienten: Patient[], verordnungen: Verordnung[]) {
  const ws = isoDay(startOfWeek(new Date()));
  const heute = isoDay(new Date());
  const res = { gkv: 0, privat: 0, selbst: 0, termine: 0, noShows: 0, absagen: 0 };
  termine.forEach((t) => {
    const tag = t.start.slice(0, 10);
    if (tag < ws || tag > heute) return;
    res.termine++;
    if (t.status === "no-show") res.noShows++;
    if (t.status === "abgesagt") res.absagen++;
    if (t.status !== "erledigt") return;
    const p = patienten.find((x) => x.id === t.patientId);
    const vo = verordnungen.find((v) => v.id === t.verordnungId);
    const w = terminWert(t, p, vo);
    if (p?.versicherung === "GKV") res.gkv += w;
    else if (p?.versicherung === "Selbstzahler") res.selbst += w;
    else res.privat += w;
  });
  return res;
}

export function auslastung(kennzahlen: WochenKennzahl[], therapeutId: string) {
  const b = kennzahlen.reduce((s, k) => s + (k.belegtStd[therapeutId] ?? 0), 0);
  const c = kennzahlen.reduce((s, k) => s + (k.kapazitaetStd[therapeutId] ?? 0), 0);
  return c ? b / c : 0;
}

export const kw = (d: Date) => {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - y.getTime()) / 86400000 + 1) / 7);
};
