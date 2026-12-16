import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DialogFooter } from "@/components/ui/dialog";
import { Field } from "@/components/common";
import { KOSTENTRAEGER } from "@/data/stammdaten";
import type { Patient, Versicherungsart } from "@/data/types";
import { datum, isoDay } from "@/lib/format";
import { Segment } from "./Segment";

export type PatientDaten = Omit<Patient, "id" | "nr" | "angelegtAm">;

const VERS_OPTIONEN: { value: Versicherungsart; label: string }[] = [
  { value: "GKV", label: "GKV" },
  { value: "PKV", label: "PKV" },
  { value: "Beihilfe", label: "Beihilfe" },
  { value: "Selbstzahler", label: "Selbstzahler" },
];

type Fehler = Partial<Record<"vorname" | "nachname" | "geburtsdatum" | "telefon" | "kostentraeger" | "dsgvo" | "email", string>>;
const REIHENFOLGE: (keyof Fehler)[] = ["vorname", "nachname", "geburtsdatum", "telefon", "email", "kostentraeger", "dsgvo"];
const FELD_ID: Record<keyof Fehler, string> = {
  vorname: "pf-vorname", nachname: "pf-nachname", geburtsdatum: "pf-geburt", telefon: "pf-telefon",
  email: "pf-email", kostentraeger: "pf-kostentraeger", dsgvo: "pf-dsgvo",
};

/** Formular für neuen Patienten (mode "neu") oder Stammdaten-Bearbeitung (mode "bearbeiten") */
export function PatientForm({ mode, initial, onSubmit, onCancel }: {
  mode: "neu" | "bearbeiten";
  initial?: Patient;
  onSubmit: (d: PatientDaten) => void;
  onCancel: () => void;
}) {
  const heute = isoDay(new Date());
  const [anrede, setAnrede] = useState<Patient["anrede"]>(initial?.anrede ?? "Frau");
  const [vorname, setVorname] = useState(initial?.vorname ?? "");
  const [nachname, setNachname] = useState(initial?.nachname ?? "");
  const [geburtsdatum, setGeburtsdatum] = useState(initial?.geburtsdatum ?? "");
  const [strasse, setStrasse] = useState(initial?.strasse ?? "");
  const [plz, setPlz] = useState(initial?.plz ?? "12345");
  const [ort, setOrt] = useState(initial?.ort ?? "Musterstadt");
  const [telefon, setTelefon] = useState(initial?.telefon ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [versicherung, setVersicherung] = useState<Versicherungsart>(initial?.versicherung ?? "GKV");
  const [kostentraegerId, setKostentraegerId] = useState(initial?.kostentraegerId ?? "");
  const [versichertenNr, setVersichertenNr] = useState(initial?.versichertenNr ?? "");
  const [befreit, setBefreit] = useState(initial?.zuzahlungsbefreit ?? false);
  const [befreitBis, setBefreitBis] = useState(initial?.befreitBis ?? "");
  const [hausarzt, setHausarzt] = useState(initial?.hausarzt ?? "");
  const [dsgvo, setDsgvo] = useState(initial?.einwilligungen.dsgvo.erteilt ?? false);
  const [sms, setSms] = useState(initial?.einwilligungen.sms.erteilt ?? false);
  const [mail, setMail] = useState(initial?.einwilligungen.email.erteilt ?? false);
  const [fehler, setFehler] = useState<Fehler>({});

  const traeger = KOSTENTRAEGER.filter((k) => k.typ === versicherung);
  const gewaehlt = KOSTENTRAEGER.find((k) => k.id === kostentraegerId);
  const mitTraeger = versicherung !== "Selbstzahler";

  const setzeVersicherung = (v: Versicherungsart) => {
    setVersicherung(v);
    if (kostentraegerId && KOSTENTRAEGER.find((k) => k.id === kostentraegerId)?.typ !== v) setKostentraegerId("");
    if (v === "Beihilfe") setKostentraegerId("k11");
    if (v !== "GKV") setBefreit(false);
  };

  const absenden = (e: React.FormEvent) => {
    e.preventDefault();
    const f: Fehler = {};
    if (!vorname.trim()) f.vorname = "Bitte den Vornamen eintragen.";
    if (!nachname.trim()) f.nachname = "Bitte den Nachnamen eintragen.";
    if (!geburtsdatum) f.geburtsdatum = "Bitte das Geburtsdatum angeben.";
    else if (geburtsdatum > heute) f.geburtsdatum = "Das Geburtsdatum liegt in der Zukunft.";
    if (!telefon.trim()) f.telefon = "Bitte eine Telefonnummer für Rückfragen eintragen.";
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) f.email = "Die E-Mail-Adresse ist unvollständig.";
    if (mitTraeger && !kostentraegerId) f.kostentraeger = "Bitte den Kostenträger auswählen.";
    if (mode === "neu" && !dsgvo) f.dsgvo = "Die DSGVO-Einwilligung ist für die Anlage erforderlich.";
    setFehler(f);
    const erster = REIHENFOLGE.find((k) => f[k]);
    if (erster) {
      requestAnimationFrame(() => document.getElementById(FELD_ID[erster])?.focus());
      return;
    }
    const ew = (neu: boolean, alt?: { erteilt: boolean; datum?: string }) =>
      neu ? { erteilt: true, datum: alt?.erteilt && alt.datum ? alt.datum : heute } : { erteilt: false };
    onSubmit({
      anrede, vorname: vorname.trim(), nachname: nachname.trim(), geburtsdatum,
      strasse: strasse.trim(), plz: plz.trim(), ort: ort.trim(), telefon: telefon.trim(),
      email: email.trim() || undefined,
      versicherung,
      kostentraegerId: mitTraeger ? kostentraegerId : undefined,
      versichertenNr: mitTraeger ? versichertenNr.trim() || undefined : undefined,
      zuzahlungsbefreit: versicherung === "GKV" && befreit,
      befreitBis: versicherung === "GKV" && befreit && befreitBis ? befreitBis : undefined,
      hausarzt: hausarzt.trim() || undefined,
      einwilligungen: {
        dsgvo: ew(dsgvo, initial?.einwilligungen.dsgvo),
        sms: ew(sms, initial?.einwilligungen.sms),
        email: ew(mail, initial?.einwilligungen.email),
      },
      notiz: initial?.notiz,
    });
  };

  return (
    <form onSubmit={absenden} noValidate className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-[140px_1fr_1fr]">
        <Field label="Anrede" htmlFor="pf-anrede">
          <Select value={anrede} onValueChange={(v) => setAnrede(v as Patient["anrede"])}>
            <SelectTrigger id="pf-anrede"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Frau">Frau</SelectItem>
              <SelectItem value="Herr">Herr</SelectItem>
              <SelectItem value="Divers">Divers</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Vorname" htmlFor="pf-vorname" required error={fehler.vorname}>
          <Input id="pf-vorname" value={vorname} onChange={(e) => setVorname(e.target.value)} aria-invalid={!!fehler.vorname} autoComplete="off" />
        </Field>
        <Field label="Nachname" htmlFor="pf-nachname" required error={fehler.nachname}>
          <Input id="pf-nachname" value={nachname} onChange={(e) => setNachname(e.target.value)} aria-invalid={!!fehler.nachname} autoComplete="off" />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Geburtsdatum" htmlFor="pf-geburt" required error={fehler.geburtsdatum}>
          <Input id="pf-geburt" type="date" max={heute} value={geburtsdatum} onChange={(e) => setGeburtsdatum(e.target.value)} aria-invalid={!!fehler.geburtsdatum} />
        </Field>
        <Field label="Telefon" htmlFor="pf-telefon" required error={fehler.telefon}>
          <Input id="pf-telefon" type="tel" value={telefon} onChange={(e) => setTelefon(e.target.value)} aria-invalid={!!fehler.telefon} autoComplete="off" />
        </Field>
        <Field label="E-Mail" htmlFor="pf-email" error={fehler.email}>
          <Input id="pf-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!fehler.email} autoComplete="off" />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_120px_1fr]">
        <Field label="Straße und Hausnummer" htmlFor="pf-strasse">
          <Input id="pf-strasse" value={strasse} onChange={(e) => setStrasse(e.target.value)} autoComplete="off" />
        </Field>
        <Field label="PLZ" htmlFor="pf-plz">
          <Input id="pf-plz" value={plz} onChange={(e) => setPlz(e.target.value)} inputMode="numeric" maxLength={5} autoComplete="off" />
        </Field>
        <Field label="Ort" htmlFor="pf-ort">
          <Input id="pf-ort" value={ort} onChange={(e) => setOrt(e.target.value)} autoComplete="off" />
        </Field>
      </div>

      <div className="flex flex-col gap-4 rounded-lg bg-muted/60 p-4">
        <Field label="Versicherungsart" required>
          <Segment ariaLabel="Versicherungsart" options={VERS_OPTIONEN} value={versicherung} onChange={setzeVersicherung} className="self-start bg-card" />
        </Field>
        {mitTraeger && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Kostenträger" htmlFor="pf-kostentraeger" required error={fehler.kostentraeger}
              hint={gewaehlt ? `IK-Nummer ${gewaehlt.ik}` : undefined}
            >
              <Select value={kostentraegerId} onValueChange={setKostentraegerId}>
                <SelectTrigger id="pf-kostentraeger" aria-invalid={!!fehler.kostentraeger}><SelectValue placeholder="Kostenträger wählen" /></SelectTrigger>
                <SelectContent>
                  {traeger.map((k) => <SelectItem key={k.id} value={k.id}>{k.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Versichertennummer" htmlFor="pf-vnr">
              <Input id="pf-vnr" value={versichertenNr} onChange={(e) => setVersichertenNr(e.target.value)} autoComplete="off" />
            </Field>
          </div>
        )}
        {versicherung === "GKV" && (
          <div className="flex flex-wrap items-end gap-6">
            <div className="flex items-center gap-3">
              <Switch id="pf-befreit" checked={befreit} onCheckedChange={setBefreit} />
              <Label htmlFor="pf-befreit">Von der Zuzahlung befreit</Label>
            </div>
            {befreit && (
              <Field label="Befreit bis" htmlFor="pf-befreit-bis" className="w-48">
                <Input id="pf-befreit-bis" type="date" value={befreitBis} onChange={(e) => setBefreitBis(e.target.value)} />
              </Field>
            )}
          </div>
        )}
        <Field label="Hausarzt" htmlFor="pf-hausarzt" className="sm:max-w-sm">
          <Input id="pf-hausarzt" value={hausarzt} onChange={(e) => setHausarzt(e.target.value)} autoComplete="off" />
        </Field>
      </div>

      {mode === "neu" && (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-[15px] font-medium">Einwilligungen</legend>
          <div className="flex items-start gap-3">
            <Checkbox id="pf-dsgvo" checked={dsgvo} onCheckedChange={(c) => setDsgvo(c === true)} aria-invalid={!!fehler.dsgvo} className="mt-0.5" />
            <div>
              <Label htmlFor="pf-dsgvo" className="font-normal">
                Einwilligung zur Verarbeitung der Gesundheitsdaten (DSGVO) <span className="text-bad" aria-hidden>*</span>
              </Label>
              <p className="text-sm text-muted-foreground">Erteilt am {datum(heute)}</p>
              {fehler.dsgvo && <p className="text-sm text-bad">{fehler.dsgvo}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Checkbox id="pf-sms" checked={sms} onCheckedChange={(c) => setSms(c === true)} />
            <Label htmlFor="pf-sms" className="font-normal">Terminerinnerung per SMS</Label>
          </div>
          <div className="flex items-center gap-3">
            <Checkbox id="pf-mail" checked={mail} onCheckedChange={(c) => setMail(c === true)} />
            <Label htmlFor="pf-mail" className="font-normal">Kontakt per E-Mail</Label>
          </div>
        </fieldset>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>Abbrechen</Button>
        <Button type="submit">{mode === "neu" ? "Patient anlegen" : "Änderungen speichern"}</Button>
      </DialogFooter>
    </form>
  );
}
