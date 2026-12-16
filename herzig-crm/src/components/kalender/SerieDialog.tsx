import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Field } from "@/components/common";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/store/AppStore";
import { HEILMITTEL_DAUER, SCHICHTEN, THERAPEUTEN } from "@/data/stammdaten";
import { istGeschlossen } from "@/data/generate";
import type { Termin } from "@/data/types";
import { einheitenGeplant, einheitenVerbraucht } from "@/lib/rules";
import { addDays, datum, isoDay, toDate, WOCHENTAGE_KURZ } from "@/lib/format";
import {
  frequenzProWoche, hatKonflikt, makeIso, naechsterWerktag, qualifikationFuer, schichtGrenzen, standardTage, timeLabel, TIME_OPTIONS, toMin, VO_AKTIV,
} from "./helpers";

interface Vorschlag { day: string; min: number; gewuenscht: number; verschoben: boolean; keinSlot: boolean }
const TAGE = [1, 2, 3, 4, 5];

export function SerieDialog({ open, voId: vorId, onClose, onCreated }: { open: boolean; voId?: string; onClose: () => void; onCreated: (ids: string[], first: string, therapeutId: string) => void }) {
  const st = useStore();
  const vos = useMemo(() => st.verordnungen.filter((v) => VO_AKTIV(v) && v.heilmittel), [st.verordnungen]);
  const [voId, setVoId] = useState("");
  const [anzahl, setAnzahl] = useState(10);
  const [proWoche, setProWoche] = useState(2);
  const [tage, setTage] = useState<number[]>([2, 4]);
  const [zeit, setZeit] = useState("10:00");
  const [therapeutId, setTherapeutId] = useState("t1");
  const [startTag, setStartTag] = useState(isoDay(naechsterWerktag(new Date())));

  const vo = vos.find((v) => v.id === voId);
  const patient = st.patient(vo?.patientId);
  const frei = vo ? Math.max(0, vo.einheiten - einheitenVerbraucht(vo, st.termine) - einheitenGeplant(vo, st.termine)) : 0;

  const waehleVo = (id: string) => {
    const v = st.verordnungen.find((x) => x.id === id);
    if (!v) return;
    setVoId(id);
    const f = Math.max(0, v.einheiten - einheitenVerbraucht(v, st.termine) - einheitenGeplant(v, st.termine));
    setAnzahl(f || v.einheiten);
    const pw = frequenzProWoche(v.frequenz);
    setProWoche(pw);
    setTage(standardTage(pw));
    const q = qualifikationFuer(v.heilmittel);
    const bisher = [...st.termine].reverse().find((t) => (t.verordnungId === v.id || t.patientId === v.patientId) && t.therapeutId);
    const passend = THERAPEUTEN.filter((t) => t.qualifikationen.includes(q));
    setTherapeutId(bisher && passend.some((t) => t.id === bisher.therapeutId) ? bisher.therapeutId : (passend[0] ?? THERAPEUTEN[0]).id);
  };

  useEffect(() => {
    if (!open) return;
    setStartTag(isoDay(naechsterWerktag(new Date())));
    setZeit("10:00");
    const start = vorId && vos.some((v) => v.id === vorId) ? vorId : "";
    if (start) waehleVo(start); else { setVoId(""); setAnzahl(10); setProWoche(2); setTage([2, 4]); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, vorId]);

  const setPw = (n: number) => { setProWoche(n); setTage(standardTage(n)); };
  const toggleTag = (d: number, on: boolean) => setTage((cur) => (on ? [...cur, d] : cur.filter((x) => x !== d)).sort());

  const dauer = vo ? (vo.doppelbehandlung ? 2 : 1) * (HEILMITTEL_DAUER[vo.heilmittel ?? "KG"] ?? 30) : 30;
  const raumId = vo?.hausbesuch ? "hb" : SCHICHTEN[therapeutId]?.raumId ?? "r1";

  const vorschlaege = useMemo<Vorschlag[]>(() => {
    if (!vo || !tage.length || anzahl < 1 || !startTag) return [];
    const res: Vorschlag[] = [];
    const eigene: { day: string; min: number }[] = [];
    const wunsch = toMin(zeit);
    let d = toDate(startTag);
    let gezaehlt = 0;
    for (let i = 0; i < 500 && gezaehlt < Math.min(anzahl, 60); i++, d = addDays(d, 1)) {
      if (istGeschlossen(d) === "geschlossen" || !tage.includes(d.getDay())) continue;
      const day = isoDay(d);
      const frei = (m: number) =>
        !hatKonflikt(st.termine, therapeutId, day, m, dauer) &&
        !eigene.some((e) => e.day === day && e.min < m + dauer && e.min + dauer > m);
      const [von, bis] = schichtGrenzen(therapeutId, d);
      const ende = istGeschlossen(d) === "halbtags" ? 12 * 60 : 19 * 60;
      let m = wunsch;
      let verschoben = false;
      let ok = m + dauer <= ende && frei(m);
      if (!ok) {
        verschoben = true;
        for (let c = Math.max(wunsch, von); c + dauer <= Math.min(bis, ende); c += 30) {
          if (frei(c)) { m = c; ok = true; break; }
        }
      }
      if (ok) { eigene.push({ day, min: m }); gezaehlt++; res.push({ day, min: m, gewuenscht: wunsch, verschoben, keinSlot: false }); }
      else res.push({ day, min: wunsch, gewuenscht: wunsch, verschoben: false, keinSlot: true });
    }
    return res;
  }, [vo, tage, anzahl, startTag, zeit, therapeutId, dauer, st.termine]);

  const gueltig = vorschlaege.filter((v) => !v.keinSlot);
  const first = gueltig[0], last = gueltig[gueltig.length - 1];

  const anlegen = () => {
    if (!vo || !gueltig.length) return;
    const serieId = `serie-${Date.now().toString(36)}`;
    const liste: Omit<Termin, "id">[] = gueltig.map((g) => ({
      patientId: vo.patientId, therapeutId, raumId, verordnungId: vo.id, start: makeIso(g.day, g.min), dauerMin: dauer,
      heilmittel: vo.heilmittel!, status: "offen", serieId,
    }));
    const neu = st.addTermine(liste);
    toast.success(`${neu.length} Termine angelegt`);
    onCreated(neu.map((n) => n.id), first.day, therapeutId);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent wide>
        <DialogHeader>
          <DialogTitle>Serientermine erzeugen</DialogTitle>
          <DialogDescription>Termine aus einer Verordnung, Feiertage und Wochenenden werden übersprungen.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Verordnung" htmlFor="se-vo" required className="sm:col-span-2"
            hint={vo && patient ? `${patient.nachname}, ${patient.vorname} · ${vo.heilmittel}${vo.doppelbehandlung ? " (Doppelbehandlung)" : ""} · ${frei} freie Einheit${frei === 1 ? "" : "en"} von ${vo.einheiten}` : undefined}>
            <Select value={voId} onValueChange={waehleVo}>
              <SelectTrigger id="se-vo"><SelectValue placeholder="Verordnung auswählen" /></SelectTrigger>
              <SelectContent>
                {vos.map((v) => <SelectItem key={v.id} value={v.id}>{v.nr} · {st.patientName(v.patientId)} · {v.heilmittel} · {v.status}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Anzahl Termine" htmlFor="se-anzahl">
            <Input id="se-anzahl" type="number" min={1} max={60} value={anzahl} onChange={(e) => setAnzahl(Math.max(1, Math.min(60, Number(e.target.value) || 1)))} />
          </Field>
          <Field label="Termine pro Woche" htmlFor="se-pw">
            <Select value={String(proWoche)} onValueChange={(v) => setPw(Number(v))}>
              <SelectTrigger id="se-pw"><SelectValue /></SelectTrigger>
              <SelectContent>{[1, 2, 3].map((n) => <SelectItem key={n} value={String(n)}>{n}× pro Woche</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <div className="flex flex-col gap-1.5">
            <Label>Wochentage</Label>
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1.5">
              {TAGE.map((d) => (
                <label key={d} className="flex items-center gap-2 text-[15px]">
                  <Checkbox checked={tage.includes(d)} onCheckedChange={(c) => toggleTag(d, c === true)} />
                  {WOCHENTAGE_KURZ[d]}
                </label>
              ))}
            </div>
          </div>
          <Field label="Uhrzeit" htmlFor="se-zeit">
            <Select value={zeit} onValueChange={setZeit}>
              <SelectTrigger id="se-zeit"><SelectValue /></SelectTrigger>
              <SelectContent>{TIME_OPTIONS.map((x) => <SelectItem key={x} value={x}>{x} Uhr</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Therapeut" htmlFor="se-th">
            <Select value={therapeutId} onValueChange={setTherapeutId}>
              <SelectTrigger id="se-th"><SelectValue /></SelectTrigger>
              <SelectContent>
                {THERAPEUTEN.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.vorname} {t.nachname}{vo && !t.qualifikationen.includes(qualifikationFuer(vo.heilmittel)) ? " (keine Qualifikation)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Startdatum" htmlFor="se-start">
            <Input id="se-start" type="date" value={startTag} onChange={(e) => setStartTag(e.target.value)} />
          </Field>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-[15px] font-medium">
            {vo && first && last
              ? `${gueltig.length} × ${vo.heilmittel}, ${tage.length}× pro Woche, ${datum(first.day)} bis ${datum(last.day)}`
              : "Vorschau"}
          </p>
          {vo && anzahl > frei && <p className="rounded-md bg-[#FBF0DC] px-3 py-2 text-[15px] text-[#7A4C0B]">Mehr Termine als freie Einheiten ({frei}). Die Verordnung wäre überbucht.</p>}
          {!vo ? (
            <p className="rounded-md bg-muted px-3 py-3 text-[15px] text-muted-foreground">Verordnung auswählen, um die Termine zu planen.</p>
          ) : !tage.length ? (
            <p className="rounded-md bg-muted px-3 py-3 text-[15px] text-muted-foreground">Mindestens einen Wochentag auswählen.</p>
          ) : (
            <ul className="max-h-56 overflow-y-auto rounded-md bg-muted/60 p-1">
              {vorschlaege.map((v) => (
                <li key={v.day} className="flex items-center gap-3 px-3 py-1.5 text-[15px]">
                  <span className="w-7 text-muted-foreground tabular-nums">{v.keinSlot ? "" : `${gueltig.indexOf(v) + 1}.`}</span>
                  <span className="tabular-nums">{WOCHENTAGE_KURZ[toDate(v.day).getDay()]}, {datum(v.day)}{!v.keinSlot && `, ${timeLabel(v.min)} Uhr`}</span>
                  {v.verschoben && !v.keinSlot && <Badge variant="warn">Konflikt, verschoben auf {timeLabel(v.min)}</Badge>}
                  {v.keinSlot && <Badge variant="bad">kein freier Slot, Tag entfällt</Badge>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Abbrechen</Button>
          <Button onClick={anlegen} disabled={!vo || !gueltig.length}>Serie anlegen</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
