import type { HeilmittelCode, Patient, Termin, Verordnung } from "@/data/types";
import { SCHICHTEN } from "@/data/stammdaten";
import { istGeschlossen } from "@/data/generate";
import { addDays, isoDay, toDate } from "@/lib/format";

export const START_MIN = 7 * 60;
export const END_MIN = 19 * 60;
export const SLOT_MIN = 30;
export const SLOT_H = 32;
export const NSLOTS = (END_MIN - START_MIN) / SLOT_MIN;

export const minutesOf = (iso: string) => parseInt(iso.slice(11, 13), 10) * 60 + parseInt(iso.slice(14, 16), 10);
const p2 = (n: number) => String(n).padStart(2, "0");
export const timeLabel = (min: number) => `${p2(Math.floor(min / 60))}:${p2(min % 60)}`;
export const makeIso = (dayIso: string, min: number) => `${dayIso}T${timeLabel(min)}`;
export const TIME_OPTIONS: string[] = Array.from({ length: NSLOTS }, (_, i) => timeLabel(START_MIN + i * SLOT_MIN));
export const toMin = (hhmm: string) => parseInt(hhmm.slice(0, 2), 10) * 60 + parseInt(hhmm.slice(3, 5), 10);

export const kurzName = (p?: Patient) => (p ? `${p.nachname}, ${p.vorname.charAt(0)}.` : "–");

/** Letzte buchbare Minute des Tages (Halbtag: 12:00) */
export function tagesEnde(d: Date): number {
  return istGeschlossen(d) === "halbtags" ? 12 * 60 : END_MIN;
}

export function hatKonflikt(termine: Termin[], therapeutId: string, dayIso: string, startMin: number, dauer: number, ignoreId?: string): Termin | undefined {
  return termine.find(
    (t) =>
      t.id !== ignoreId &&
      t.therapeutId === therapeutId &&
      t.status !== "abgesagt" &&
      t.start.slice(0, 10) === dayIso &&
      minutesOf(t.start) < startMin + dauer &&
      minutesOf(t.start) + t.dauerMin > startMin,
  );
}

export function schichtGrenzen(therapeutId: string, d: Date): [number, number] {
  const s = SCHICHTEN[therapeutId];
  if (!s) return [START_MIN, END_MIN];
  const bis = d.getDay() === 5 ? s.freitagBis : s.bis;
  return [Math.round(s.von * 60), Math.min(Math.round(bis * 60), tagesEnde(d))];
}

export function frequenzProWoche(f: string): number {
  const m = f.match(/(\d)\s*x/i) ?? f.match(/\d/);
  const n = m ? parseInt(m[1] ?? m[0], 10) : 2;
  return Math.max(1, Math.min(3, n));
}

export function standardTage(proWoche: number): number[] {
  return proWoche === 1 ? [2] : proWoche === 3 ? [1, 3, 5] : [2, 4]; // getDay(): Mo=1 … Fr=5
}

export function naechsterWerktag(from: Date): Date {
  let d = addDays(from, 1);
  for (let i = 0; i < 14 && istGeschlossen(d) === "geschlossen"; i++) d = addDays(d, 1);
  return d;
}

export function isoKW(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t.getTime() - y0.getTime()) / 86400000 + 1) / 7);
}

export function qualifikationFuer(h?: HeilmittelCode | string): string {
  return h === "MLD30" || h === "MLD45" ? "MLD" : (h ?? "KG");
}

export const VO_AKTIV = (v: Verordnung) => v.status === "neu" || v.status === "in Behandlung";
export const dayIsoOf = (d: Date | string) => isoDay(toDate(d));

/** Spurzuordnung für überlappende Termine in einer Spalte */
export function lanes(list: Termin[]): Map<string, { lane: number; count: number }> {
  const res = new Map<string, { lane: number; count: number }>();
  const sorted = [...list].sort((a, b) => a.start.localeCompare(b.start));
  let cluster: { t: Termin; lane: number }[] = [];
  let clusterEnd = -1;
  const flush = () => {
    const count = Math.max(1, ...cluster.map((c) => c.lane + 1));
    cluster.forEach((c) => res.set(c.t.id, { lane: c.lane, count }));
    cluster = [];
  };
  const laneEnds: number[] = [];
  for (const t of sorted) {
    const s = minutesOf(t.start);
    if (cluster.length && s >= clusterEnd) { flush(); laneEnds.length = 0; }
    let lane = laneEnds.findIndex((e) => e <= s);
    if (lane < 0) { lane = laneEnds.length; laneEnds.push(0); }
    laneEnds[lane] = s + t.dauerMin;
    cluster.push({ t, lane });
    clusterEnd = Math.max(clusterEnd, s + t.dauerMin);
  }
  if (cluster.length) flush();
  return res;
}
