import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/common";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/store/AppStore";
import { HEILMITTEL_DAUER, RAEUME, SCHICHTEN, THERAPEUTEN } from "@/data/stammdaten";
import type { Termin } from "@/data/types";
import { datum, toDate } from "@/lib/format";
import { istGeschlossen } from "@/data/generate";
import { hatKonflikt, kurzName, makeIso, minutesOf, tagesEnde, timeLabel, TIME_OPTIONS, toMin, VO_AKTIV } from "./helpers";

export interface AnlegenVorgabe { day: string; min: number; therapeutId: string; raumId: string }
const HM = ["KG", "KG-ZNS", "KG-Gerät", "MT", "MLD30", "MLD45", "WT", "Privat", "Erstbefund"] as const;

export function TerminAnlegenDialog({ vorgabe, onClose, onCreated }: { vorgabe: AnlegenVorgabe | null; onClose: () => void; onCreated: (t: Termin) => void }) {
  const st = useStore();
  const [suche, setSuche] = useState("");
  const [patientId, setPatientId] = useState("");
  const [voId, setVoId] = useState("none");
  const [heilmittel, setHeilmittel] = useState<string>("KG");
  const [dauer, setDauer] = useState("30");
  const [day, setDay] = useState("");
  const [zeit, setZeit] = useState("08:00");
  const [therapeutId, setTherapeutId] = useState("t1");
  const [raumId, setRaumId] = useState("r1");
  const [fehler, setFehler] = useState<{ feld: string; text: string } | null>(null);

  useEffect(() => {
    if (!vorgabe) return;
    setSuche(""); setPatientId(""); setVoId("none"); setHeilmittel("KG"); setDauer("30"); setFehler(null);
    setDay(vorgabe.day); setZeit(timeLabel(vorgabe.min)); setTherapeutId(vorgabe.therapeutId); setRaumId(vorgabe.raumId);
  }, [vorgabe]);

  const patienten = useMemo(() => {
    const q = suche.trim().toLowerCase();
    const l = [...st.patienten].sort((a, b) => a.nachname.localeCompare(b.nachname, "de"));
    const f = q ? l.filter((p) => `${p.nachname} ${p.vorname} ${p.nr}`.toLowerCase().includes(q)) : l;
    return f.slice(0, 80);
  }, [st.patienten, suche]);
  const vos = st.verordnungen.filter((v) => v.patientId === patientId && VO_AKTIV(v));

  const setVo = (id: string) => {
    setVoId(id);
    const v = st.verordnungen.find((x) => x.id === id);
    if (v?.heilmittel) { setHeilmittel(v.heilmittel); setDauer(String((v.doppelbehandlung ? 2 : 1) * (HEILMITTEL_DAUER[v.heilmittel] ?? 30))); if (v.hausbesuch) setRaumId("hb"); }
  };
  const setHm = (h: string) => { setHeilmittel(h); setDauer(String(HEILMITTEL_DAUER[h] ?? 30)); };
  const setTh = (id: string) => { setTherapeutId(id); if (raumId !== "hb" && SCHICHTEN[id]) setRaumId(SCHICHTEN[id].raumId); };

  const fail = (feld: string, text: string) => { setFehler({ feld, text }); document.getElementById(feld)?.focus(); };

  const speichern = () => {
    if (!patientId) return fail("ta-patient", "Bitte einen Patienten auswählen.");
    if (!day) return fail("ta-datum", "Bitte ein Datum angeben.");
    const d = toDate(day);
    const start = toMin(zeit), dm = Number(dauer);
    if (istGeschlossen(d) === "geschlossen") return fail("ta-datum", `Am ${datum(day)} ist die Praxis geschlossen.`);
    if (start + dm > tagesEnde(d)) return fail("ta-zeit", "Der Termin endet nach Praxisschluss.");
    const k = hatKonflikt(st.termine, therapeutId, day, start, dm);
    if (k) return fail("ta-zeit", `Therapeut ist zu dieser Zeit belegt (${kurzName(st.patient(k.patientId))}, ${timeLabel(minutesOf(k.start))} Uhr).`);
    const [neu] = st.addTermine([{
      patientId, therapeutId, raumId, verordnungId: voId === "none" ? undefined : voId,
      start: makeIso(day, start), dauerMin: dm, heilmittel: heilmittel as Termin["heilmittel"], status: "offen",
    }]);
    toast.success(`Termin angelegt: ${datum(day)}, ${zeit} Uhr`);
    onCreated(neu);
    onClose();
  };

  return (
    <Dialog open={!!vorgabe} onOpenChange={(o) => !o && onClose()}>
      <DialogContent wide>
        <DialogHeader>
          <DialogTitle>Termin anlegen</DialogTitle>
          <DialogDescription>Der Termin wird mit Status „offen“ angelegt.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Patient suchen" htmlFor="ta-suche">
            <Input id="ta-suche" value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="Name oder Patientennummer" />
          </Field>
          <Field label="Patient" htmlFor="ta-patient" required error={fehler?.feld === "ta-patient" ? fehler.text : undefined}>
            <Select value={patientId} onValueChange={(v) => { setPatientId(v); setVoId("none"); }}>
              <SelectTrigger id="ta-patient" aria-invalid={fehler?.feld === "ta-patient"}><SelectValue placeholder="Patient auswählen" /></SelectTrigger>
              <SelectContent>{patienten.map((p) => <SelectItem key={p.id} value={p.id}>{p.nachname}, {p.vorname} ({p.nr})</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Verordnung (optional)" htmlFor="ta-vo">
            <Select value={voId} onValueChange={setVo} disabled={!patientId}>
              <SelectTrigger id="ta-vo"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Ohne Verordnung</SelectItem>
                {vos.map((v) => <SelectItem key={v.id} value={v.id}>{v.nr} · {v.heilmittel} · {v.icd10}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Heilmittel" htmlFor="ta-hm">
            <Select value={heilmittel} onValueChange={setHm}>
              <SelectTrigger id="ta-hm"><SelectValue /></SelectTrigger>
              <SelectContent>{HM.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Datum" htmlFor="ta-datum" required error={fehler?.feld === "ta-datum" ? fehler.text : undefined}>
            <Input id="ta-datum" type="date" value={day} onChange={(e) => setDay(e.target.value)} aria-invalid={fehler?.feld === "ta-datum"} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Uhrzeit" htmlFor="ta-zeit" required error={fehler?.feld === "ta-zeit" ? fehler.text : undefined} className="col-span-2 sm:col-span-1">
              <Select value={zeit} onValueChange={setZeit}>
                <SelectTrigger id="ta-zeit" aria-invalid={fehler?.feld === "ta-zeit"}><SelectValue /></SelectTrigger>
                <SelectContent>{TIME_OPTIONS.map((x) => <SelectItem key={x} value={x}>{x} Uhr</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Dauer" htmlFor="ta-dauer" className="col-span-2 sm:col-span-1">
              <Select value={dauer} onValueChange={setDauer}>
                <SelectTrigger id="ta-dauer"><SelectValue /></SelectTrigger>
                <SelectContent>{["30", "45", "60", "90"].map((x) => <SelectItem key={x} value={x}>{x} Min.</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Therapeut" htmlFor="ta-th">
            <Select value={therapeutId} onValueChange={setTh}>
              <SelectTrigger id="ta-th"><SelectValue /></SelectTrigger>
              <SelectContent>{THERAPEUTEN.map((t) => <SelectItem key={t.id} value={t.id}>{t.vorname} {t.nachname}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Raum" htmlFor="ta-raum">
            <Select value={raumId} onValueChange={setRaumId}>
              <SelectTrigger id="ta-raum"><SelectValue /></SelectTrigger>
              <SelectContent>
                {RAEUME.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
                <SelectItem value="hb">Hausbesuch</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Abbrechen</Button>
          <Button onClick={speichern}>Termin anlegen</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
