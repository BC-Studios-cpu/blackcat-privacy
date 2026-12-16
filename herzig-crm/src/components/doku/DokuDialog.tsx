import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DialogFooter } from "@/components/ui/dialog";
import { Field, VoStatusBadge } from "@/components/common";
import { THERAPEUTEN } from "@/data/stammdaten";
import type { Termin } from "@/data/types";
import { datum, isoLocal, uhrzeit, datumZeit } from "@/lib/format";
import { einheitenVerbraucht } from "@/lib/rules";
import { cn } from "@/lib/utils";
import { useStore } from "@/store/AppStore";
import { SignaturePad, type SignaturePadHandle } from "./SignaturePad";

const MASSNAHMEN: Record<string, string> = {
  KG: "Krankengymnastik, Mobilisation, Kräftigung, Heimübungsprogramm",
  "KG-ZNS": "Neurophysiologische Behandlung, Haltungs- und Bewegungsschulung",
  "KG-Gerät": "Gerätegestütztes Training, Anleitung und Kontrolle der Ausführung",
  MT: "Manuelle Therapie, Traktion, Weichteiltechniken",
  MLD30: "Manuelle Lymphdrainage, Entstauungsgriffe",
  MLD45: "Manuelle Lymphdrainage, Entstauungsgriffe",
  WT: "Wärmeanwendung",
  Privat: "Individuelle Behandlung nach Befund",
  Erstbefund: "Erstbefund, Anamnese, Therapieplanung",
};

function SchmerzSkala({ label, value, onChange, id }: { label: string; value: number; onChange: (v: number) => void; id: string }) {
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-1.5">
      <span id={id} className="text-[15px] font-medium">{label}</span>
      <div className="grid grid-cols-11 gap-1">
        {Array.from({ length: 11 }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={value === i}
            aria-label={`${label}: ${i}`}
            onClick={() => onChange(i)}
            className={cn(
              "h-10 rounded-md text-[15px] font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              value === i ? "bg-primary text-primary-foreground" : "bg-muted text-foreground/80 hover:bg-petrol-100",
            )}
          >
            {i}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DokuKopf({ termin }: { termin: Termin }) {
  const store = useStore();
  const vo = store.verordnung(termin.verordnungId);
  const th = THERAPEUTEN.find((t) => t.id === termin.therapeutId);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px] text-muted-foreground">
      <span className="font-medium text-foreground">{store.patientName(termin.patientId)}</span>
      <span>{datum(termin.start)}, {uhrzeit(termin.start)} Uhr</span>
      <span>{termin.heilmittel}</span>
      {th && <span>{th.vorname} {th.nachname}</span>}
      {vo && <><span>{vo.nr}</span><VoStatusBadge status={vo.status} /></>}
    </div>
  );
}

export function DokuFormular({ termin, onFertig }: { termin: Termin; onFertig: () => void }) {
  const store = useStore();
  const vo = store.verordnung(termin.verordnungId);
  const [notiz, setNotiz] = useState("");
  const [befund, setBefund] = useState("");
  const [massnahmen, setMassnahmen] = useState(MASSNAHMEN[termin.heilmittel] ?? "");
  const [vorher, setVorher] = useState(5);
  const [nachher, setNachher] = useState(3);
  const [leer, setLeer] = useState(true);
  const [fehler, setFehler] = useState<{ notiz?: string; unterschrift?: string }>({});
  const pad = useRef<SignaturePadHandle>(null);

  const verbraucht = vo ? einheitenVerbraucht(vo, store.termine) : 0;
  const einheitNr = verbraucht + 1;

  const speichern = () => {
    const f: typeof fehler = {};
    if (!notiz.trim()) f.notiz = "Bitte eine Kurznotiz zur Behandlung eintragen.";
    if (pad.current?.isEmpty()) f.unterschrift = "Die Bestätigung des Patienten fehlt. Bitte im Feld unterschreiben lassen.";
    setFehler(f);
    if (f.notiz) { document.getElementById("doku-notiz")?.focus(); return; }
    if (f.unterschrift) return;
    const therapeutId = store.rolle === "therapeut" ? store.aktiverTherapeutId : termin.therapeutId;
    store.dokumentieren(termin.id, {
      notiz: notiz.trim(), befund: befund.trim(), schmerzVorher: vorher, schmerzNachher: nachher,
      massnahmen: massnahmen.trim(), unterschrift: pad.current!.toDataURL(),
      bestaetigtAm: isoLocal(new Date()), dokumentiertVon: therapeutId,
    });
    if (vo) {
      toast.success(`Dokumentation gespeichert – Einheit ${Math.min(einheitNr, vo.einheiten)} von ${vo.einheiten} erbracht`);
      if (einheitNr >= vo.einheiten) toast.success("Verordnung abgeschlossen – bereit zur Abrechnung");
    } else {
      toast.success("Dokumentation gespeichert");
    }
    onFertig();
  };

  return (
    <div className="flex flex-col gap-5">
      {vo && (
        <p className="text-[15px]">
          <span className="font-medium">Einheit {einheitNr} von {vo.einheiten}</span>
          <span className="text-muted-foreground"> · {vo.nr}</span>
        </p>
      )}
      <Field label="Kurznotiz" htmlFor="doku-notiz" required error={fehler.notiz}>
        <Textarea id="doku-notiz" rows={3} value={notiz} onChange={(e) => setNotiz(e.target.value)} aria-invalid={!!fehler.notiz}
          placeholder="Verlauf der Behandlung in wenigen Sätzen" />
      </Field>
      <Field label="Befund" htmlFor="doku-befund">
        <Textarea id="doku-befund" rows={3} value={befund} onChange={(e) => setBefund(e.target.value)} placeholder="Aktueller Befund, Beweglichkeit, Auffälligkeiten" />
      </Field>
      <Field label="Durchgeführte Maßnahmen" htmlFor="doku-massnahmen">
        <Input id="doku-massnahmen" value={massnahmen} onChange={(e) => setMassnahmen(e.target.value)} />
      </Field>
      <div className="flex flex-col gap-2">
        <div className="grid gap-4 md:grid-cols-2">
          <SchmerzSkala id="schmerz-vorher" label="Schmerz vorher" value={vorher} onChange={setVorher} />
          <SchmerzSkala id="schmerz-nachher" label="Schmerz nachher" value={nachher} onChange={setNachher} />
        </div>
        <p className="text-sm text-muted-foreground">0 = kein Schmerz, 10 = stärkster vorstellbarer Schmerz</p>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label>Patient hat Behandlung bestätigt <span className="text-bad" aria-hidden>*</span></Label>
          <Button type="button" variant="ghost" size="sm" disabled={leer} onClick={() => { pad.current?.clear(); }}>Unterschrift löschen</Button>
        </div>
        <SignaturePad ref={pad} invalid={!!fehler.unterschrift} onChange={(l) => { setLeer(l); if (!l) setFehler((x) => ({ ...x, unterschrift: undefined })); }} />
        {fehler.unterschrift && <p className="text-sm text-bad">{fehler.unterschrift}</p>}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onFertig}>Abbrechen</Button>
        <Button type="button" onClick={speichern}>Dokumentation speichern</Button>
      </DialogFooter>
    </div>
  );
}

export function DokuLesen({ termin, onFertig }: { termin: Termin; onFertig: () => void }) {
  const d = termin.doku!;
  const th = THERAPEUTEN.find((t) => t.id === d.dokumentiertVon);
  const Zeile = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 whitespace-pre-wrap text-[15px]">{children || <span className="text-muted-foreground">nicht erfasst</span>}</dd>
    </div>
  );
  return (
    <div className="flex flex-col gap-5">
      <dl className="flex flex-col gap-4">
        <Zeile label="Kurznotiz">{d.notiz}</Zeile>
        <Zeile label="Befund">{d.befund}</Zeile>
        <Zeile label="Durchgeführte Maßnahmen">{d.massnahmen}</Zeile>
        <Zeile label="Schmerz vorher → nachher"><span className="tabular-nums">{d.schmerzVorher} → {d.schmerzNachher}</span> (Skala 0 bis 10)</Zeile>
        <Zeile label="Dokumentiert von">{th ? `${th.vorname} ${th.nachname}` : ""}</Zeile>
      </dl>
      <div className="flex flex-col gap-2">
        <span className="text-[15px] font-medium">Patient hat Behandlung bestätigt</span>
        {d.unterschrift ? (
          <div className="rounded-md border border-input bg-white p-2">
            <img src={d.unterschrift} alt="Unterschrift des Patienten" className="h-32 w-auto max-w-full object-contain" />
          </div>
        ) : (
          <p className="text-[15px] text-muted-foreground">Keine Unterschrift hinterlegt.</p>
        )}
        {d.bestaetigtAm && <p className="text-sm text-muted-foreground">Bestätigt am {datumZeit(d.bestaetigtAm)}</p>}
      </div>
      <DialogFooter><Button type="button" variant="outline" onClick={onFertig}>Schließen</Button></DialogFooter>
    </div>
  );
}
