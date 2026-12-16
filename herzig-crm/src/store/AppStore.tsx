import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { generateDemoDaten, type DemoDaten } from "@/data/generate";
import type {
  Dokumentation, Patient, Rechnung, Rolle, Sammelabrechnung, Termin, Verordnung, ZuzahlungZahlung,
} from "@/data/types";
import { KOSTENTRAEGER } from "@/data/stammdaten";
import { isoDay, isoLocal } from "@/lib/format";
import { behandlungsKosten, einheitenVerbraucht, zuzahlungBetrag } from "@/lib/rules";

const STORAGE_KEY = "herzig-demo-v1";

interface State extends DemoDaten {
  rolle: Rolle;
  aktiverTherapeutId: string; // für Rolle "Therapeut"
  erzeugtAm: string;
}

function initial(): State {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (s.erzeugtAm === isoDay(new Date())) return s;
    }
  } catch { /* ignore */ }
  return { ...generateDemoDaten(), rolle: "inhaber", aktiverTherapeutId: "t1", erzeugtAm: isoDay(new Date()) };
}

let idCounter = 0;
const newId = (prefix: string) => `${prefix}${Date.now().toString(36)}${(idCounter++).toString(36)}`;

export interface AppStore extends State {
  setRolle: (r: Rolle) => void;
  setAktiverTherapeut: (id: string) => void;
  reset: () => void;

  addPatient: (p: Omit<Patient, "id" | "nr" | "angelegtAm">) => Patient;
  updatePatient: (id: string, patch: Partial<Patient>) => void;

  addVerordnung: (v: Omit<Verordnung, "id" | "nr" | "angelegtAm" | "einheitenHistorisch">) => Verordnung;
  updateVerordnung: (id: string, patch: Partial<Verordnung>) => void;

  addTermine: (t: Omit<Termin, "id">[]) => Termin[];
  updateTermin: (id: string, patch: Partial<Termin>) => void;
  moveTermin: (id: string, start: string, therapeutId?: string, raumId?: string) => void;
  smsSenden: (terminIds: string[]) => void;
  dokumentieren: (terminId: string, doku: Dokumentation) => void;

  zuzahlungKassieren: (verordnungId: string, zahlart: ZuzahlungZahlung["zahlart"]) => ZuzahlungZahlung;
  sammelabrechnungErstellen: (verordnungIds: string[]) => Sammelabrechnung;
  sammelabrechnungUebermitteln: (id: string) => void;
  sammelabrechnungBezahlt: (id: string) => void;

  addRechnung: (r: Omit<Rechnung, "id" | "nr">) => Rechnung;
  updateRechnung: (id: string, patch: Partial<Rechnung>) => void;
  mahnen: (id: string) => void;

  // Helfer
  patient: (id?: string) => Patient | undefined;
  verordnung: (id?: string) => Verordnung | undefined;
  patientName: (id?: string) => string;
}

const Ctx = createContext<AppStore | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const stateRef = useRef(s);
  stateRef.current = s;

  useEffect(() => {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch { /* voll? egal */ }
  }, [s]);

  const update = useCallback((fn: (prev: State) => State) => setS((prev) => fn(prev)), []);

  const api = useMemo<AppStore>(() => {
    const jahr = new Date().getFullYear();
    return {
      ...s,
      setRolle: (rolle) => update((p) => ({ ...p, rolle })),
      setAktiverTherapeut: (aktiverTherapeutId) => update((p) => ({ ...p, aktiverTherapeutId })),
      reset: () => {
        try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
        setS({ ...generateDemoDaten(), rolle: stateRef.current.rolle, aktiverTherapeutId: stateRef.current.aktiverTherapeutId, erzeugtAm: isoDay(new Date()) });
      },

      addPatient: (data) => {
        const cur = stateRef.current;
        const maxNr = Math.max(...cur.patienten.map((p) => Number(p.nr.slice(2))));
        const p: Patient = { ...data, id: newId("p"), nr: `P-${maxNr + 7}`, angelegtAm: isoDay(new Date()) };
        update((prev) => ({ ...prev, patienten: [p, ...prev.patienten] }));
        return p;
      },
      updatePatient: (id, patch) => update((prev) => ({ ...prev, patienten: prev.patienten.map((p) => (p.id === id ? { ...p, ...patch } : p)) })),

      addVerordnung: (data) => {
        const cur = stateRef.current;
        const maxNr = Math.max(...cur.verordnungen.map((v) => Number(v.nr.split("-")[2])));
        const v: Verordnung = { ...data, id: newId("v"), nr: `VO-${jahr}-${String(maxNr + 1).padStart(4, "0")}`, angelegtAm: isoDay(new Date()), einheitenHistorisch: 0 };
        update((prev) => ({ ...prev, verordnungen: [v, ...prev.verordnungen] }));
        return v;
      },
      updateVerordnung: (id, patch) => update((prev) => ({ ...prev, verordnungen: prev.verordnungen.map((v) => (v.id === id ? { ...v, ...patch } : v)) })),

      addTermine: (list) => {
        const neu = list.map((t) => ({ ...t, id: newId("tm") }));
        update((prev) => ({ ...prev, termine: [...prev.termine, ...neu].sort((a, b) => a.start.localeCompare(b.start)) }));
        return neu;
      },
      updateTermin: (id, patch) => update((prev) => ({ ...prev, termine: prev.termine.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      moveTermin: (id, start, therapeutId, raumId) =>
        update((prev) => ({
          ...prev,
          termine: prev.termine
            .map((t) => (t.id === id ? { ...t, start, therapeutId: therapeutId ?? t.therapeutId, raumId: raumId ?? t.raumId } : t))
            .sort((a, b) => a.start.localeCompare(b.start)),
        })),
      smsSenden: (ids) => {
        const now = isoLocal(new Date());
        update((prev) => ({ ...prev, termine: prev.termine.map((t) => (ids.includes(t.id) ? { ...t, smsGesendetAm: now } : t)) }));
      },
      dokumentieren: (terminId, doku) =>
        update((prev) => {
          const termine = prev.termine.map((t) => (t.id === terminId ? { ...t, doku, status: "erledigt" as const } : t));
          const t = termine.find((x) => x.id === terminId);
          let verordnungen = prev.verordnungen;
          if (t?.verordnungId) {
            verordnungen = prev.verordnungen.map((v) => {
              if (v.id !== t.verordnungId) return v;
              const used = einheitenVerbraucht(v, termine);
              if (used >= v.einheiten && (v.status === "in Behandlung" || v.status === "neu")) return { ...v, status: "abgeschlossen" as const };
              if (v.status === "neu") return { ...v, status: "in Behandlung" as const };
              return v;
            });
          }
          return { ...prev, termine, verordnungen };
        }),

      zuzahlungKassieren: (verordnungId, zahlart) => {
        const cur = stateRef.current;
        const nr = cur.zuzahlungen.length + 401 + 50;
        const z: ZuzahlungZahlung = { verordnungId, zahlart, bezahltAm: isoDay(new Date()), quittungNr: `Q-${jahr}-${String(nr).padStart(4, "0")}` };
        update((prev) => ({ ...prev, zuzahlungen: [...prev.zuzahlungen.filter((x) => x.verordnungId !== verordnungId), z] }));
        return z;
      },
      sammelabrechnungErstellen: (ids) => {
        const cur = stateRef.current;
        let brutto = 0, zz = 0;
        ids.forEach((id) => {
          const v = cur.verordnungen.find((x) => x.id === id)!;
          const p = cur.patienten.find((x) => x.id === v.patientId);
          brutto += behandlungsKosten(v);
          zz += zuzahlungBetrag(v, p);
        });
        const r2 = (x: number) => Math.round(x * 100) / 100;
        const sa: Sammelabrechnung = {
          id: newId("s"),
          nr: `SA-${jahr}-${String(cur.sammelabrechnungen.length + 10).padStart(2, "0")}`,
          erstelltAm: isoDay(new Date()),
          status: "erstellt",
          verordnungIds: ids,
          summeBrutto: r2(brutto), summeZuzahlung: r2(zz), summeNetto: r2(brutto - zz),
        };
        update((prev) => ({
          ...prev,
          sammelabrechnungen: [sa, ...prev.sammelabrechnungen],
          verordnungen: prev.verordnungen.map((v) => (ids.includes(v.id) ? { ...v, sammelabrechnungId: sa.id } : v)),
        }));
        return sa;
      },
      sammelabrechnungUebermitteln: (id) =>
        update((prev) => {
          const sa = prev.sammelabrechnungen.find((x) => x.id === id);
          return {
            ...prev,
            sammelabrechnungen: prev.sammelabrechnungen.map((x) => (x.id === id ? { ...x, status: "übermittelt" as const, uebermitteltAm: isoDay(new Date()) } : x)),
            verordnungen: prev.verordnungen.map((v) => (sa?.verordnungIds.includes(v.id) ? { ...v, status: "abgerechnet" as const } : v)),
          };
        }),
      sammelabrechnungBezahlt: (id) =>
        update((prev) => ({
          ...prev,
          sammelabrechnungen: prev.sammelabrechnungen.map((x) => (x.id === id ? { ...x, status: "bezahlt" as const, bezahltAm: isoDay(new Date()) } : x)),
        })),

      addRechnung: (data) => {
        const cur = stateRef.current;
        const maxNr = Math.max(...cur.rechnungen.map((r) => Number(r.nr.split("-")[2])));
        const r: Rechnung = { ...data, id: newId("re"), nr: `RE-${jahr}-${String(maxNr + 1).padStart(4, "0")}` };
        update((prev) => ({ ...prev, rechnungen: [r, ...prev.rechnungen] }));
        return r;
      },
      updateRechnung: (id, patch) => update((prev) => ({ ...prev, rechnungen: prev.rechnungen.map((r) => (r.id === id ? { ...r, ...patch } : r)) })),
      mahnen: (id) =>
        update((prev) => ({
          ...prev,
          rechnungen: prev.rechnungen.map((r) =>
            r.id === id ? { ...r, status: "gemahnt" as const, mahnstufe: Math.min(3, r.mahnstufe + 1) as Rechnung["mahnstufe"] } : r,
          ),
        })),

      patient: (id) => s.patienten.find((p) => p.id === id),
      verordnung: (id) => s.verordnungen.find((v) => v.id === id),
      patientName: (id) => {
        const p = s.patienten.find((x) => x.id === id);
        return p ? `${p.nachname}, ${p.vorname}` : "–";
      },
    };
  }, [s, update]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore außerhalb des Providers");
  return c;
}

export const kostentraeger = (id?: string) => KOSTENTRAEGER.find((k) => k.id === id);
