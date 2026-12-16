import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarPlus, Pencil, Wallet } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, PageHeader, PruefListe, TerminStatusBadge, VoStatusBadge, VersicherungBadge } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { useStore } from "@/store/AppStore";
import { DIAGNOSEGRUPPEN, KOSTENTRAEGER, LEITSYMPTOMATIK, preis } from "@/data/stammdaten";
import type { ReactNode } from "react";
import type { VerordnungStatus } from "@/data/types";
import { behandlungsKosten, einheitenGeplant, einheitenVerbraucht, fristEnde, preisProEinheit, pruefeVerordnung, zuzahlungAufschluesselung } from "@/lib/rules";
import { datum, eur, isoLocal, uhrzeit, wochentag } from "@/lib/format";

const STATI: VerordnungStatus[] = ["neu", "in Behandlung", "abgeschlossen", "abgerechnet"];

function Def({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-[15px]">{children || "–"}</dd>
    </div>
  );
}

export default function VerordnungDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { verordnung, patient, termine, zuzahlungen, sammelabrechnungen, updateVerordnung } = useStore();
  const vo = verordnung(id);

  if (!vo) {
    return <EmptyState title="Verordnung nicht gefunden" text="Die Verordnung existiert nicht (mehr). Eventuell wurde die Demo zurückgesetzt." action={<Button onClick={() => navigate("/verordnungen")}>Zur Verordnungsliste</Button>} />;
  }

  const pat = patient(vo.patientId);
  const kt = KOSTENTRAEGER.find((k) => k.id === vo.kostentraegerId);
  const verbraucht = einheitenVerbraucht(vo, termine);
  const geplant = einheitenGeplant(vo, termine);
  const pruef = pruefeVerordnung(vo, pat, termine);
  const meine = termine.filter((t) => t.verordnungId === vo.id).sort((a, b) => a.start.localeCompare(b.start));
  const zahlung = zuzahlungen.find((z) => z.verordnungId === vo.id);
  const zz = zuzahlungAufschluesselung(vo, pat);
  const sammel = sammelabrechnungen.find((s) => s.id === vo.sammelabrechnungId);
  const frei = vo.einheiten - verbraucht - geplant;
  const kannSerie = (vo.status === "neu" || vo.status === "in Behandlung") && frei > 0;
  const gkv = pat?.versicherung === "GKV";
  const kannKassieren = gkv && !pat?.zuzahlungsbefreit && !zahlung;
  const jetzt = isoLocal(new Date());
  const gruppe = DIAGNOSEGRUPPEN.find((d) => d.code === vo.diagnosegruppe);
  const hm = preis(vo.heilmittel);

  return (
    <div>
      <Link to="/verordnungen" className="mb-3 inline-flex items-center gap-1 text-[15px] text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Verordnungen</Link>
      <PageHeader
        title={`Verordnung ${vo.nr}`}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <Link to={`/patienten/${vo.patientId}`} className="text-primary hover:underline">{pat ? `${pat.vorname} ${pat.nachname}` : "Unbekannter Patient"}</Link>
            {pat && <VersicherungBadge art={pat.versicherung} />}
            <VoStatusBadge status={vo.status} />
          </span>
        }
        actions={
          <>
            <div className="w-44">
              <Select value={vo.status} onValueChange={(v) => { updateVerordnung(vo.id, { status: v as VerordnungStatus }); toast.success(`Status geändert: ${v}`); }}>
                <SelectTrigger aria-label="Status ändern"><SelectValue /></SelectTrigger>
                <SelectContent>{STATI.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {kannKassieren && (
              <Button variant="outline" onClick={() => navigate(`/abrechnung?tab=zuzahlung&vo=${vo.id}`)}><Wallet className="h-4 w-4" />Zuzahlung kassieren</Button>
            )}
            <Button variant="outline" onClick={() => navigate(`/verordnungen/${vo.id}/bearbeiten`)}><Pencil className="h-4 w-4" />Bearbeiten</Button>
            <Button
              variant={kannSerie ? "default" : "outline"}
              disabled={!kannSerie}
              title={kannSerie ? undefined : "Keine freien Einheiten oder Verordnung abgeschlossen"}
              onClick={() => navigate(`/kalender?serie=${vo.id}`)}
            ><CalendarPlus className="h-4 w-4" />Serientermine erzeugen</Button>
          </>
        }
      />

      <div className="flex flex-col gap-6">
        <Card className="p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[22px] font-semibold tabular-nums">{verbraucht} von {vo.einheiten} Einheiten</h2>
            <span className="text-[15px] text-muted-foreground">
              {geplant > 0 ? `${geplant} weitere geplant` : "keine weiteren Termine geplant"}
              {frei > 0 ? `, ${frei} noch nicht terminiert` : ""}
            </span>
          </div>
          <Progress className="mt-3 h-3" value={verbraucht} max={vo.einheiten} tone={verbraucht >= vo.einheiten ? "ok" : "primary"} />
          {pruef.length > 0 && (
            <div className="mt-5">
              <h3 className="mb-2 text-[15px] font-semibold">Automatische Prüfung</h3>
              <PruefListe items={pruef} />
            </div>
          )}
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <h2 className="mb-4 text-[17px] font-semibold">Verordnungsdaten</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
              <Def label="Kostenträger">{kt ? `${kt.name}` : "Selbstzahler"}</Def>
              <Def label="IK-Nummer">{kt?.ik}</Def>
              <Def label="Ausstellungsdatum">{datum(vo.ausstellungsdatum)}</Def>
              <Def label="Behandlungsbeginn spätestens">{datum(fristEnde(vo))}</Def>
              <Def label="Verordnender Arzt">{vo.arzt}</Def>
              <Def label="LANR">{vo.lanr}</Def>
              <Def label="ICD-10">{vo.icd10 ? `${vo.icd10}${vo.icd10Text ? ` – ${vo.icd10Text}` : ""}` : ""}</Def>
              <Def label="Diagnosegruppe">{gruppe ? `${gruppe.code} – ${gruppe.text}` : ""}</Def>
              <Def label="Leitsymptomatik">{vo.leitsymptomatik ? `${LEITSYMPTOMATIK[vo.leitsymptomatik]}${vo.leitsymptomatikText ? `: ${vo.leitsymptomatikText}` : ""}` : ""}</Def>
              <Def label="Heilmittel">{vo.heilmittel ? `${vo.heilmittel}${hm ? ` – ${hm.bezeichnung}` : ""}${vo.ergaenzendesHeilmittel ? `, ergänzend ${vo.ergaenzendesHeilmittel}` : ""}` : ""}</Def>
              <Def label="Menge und Frequenz">{`${vo.einheiten} Einheiten, ${vo.frequenz || "–"}`}</Def>
              <Def label="Besonderheiten">
                {[vo.doppelbehandlung && "Doppelbehandlung", vo.hausbesuch && "Hausbesuch", vo.blanko && "Blankoverordnung", vo.dringlich && "dringlich (14 Tage)", vo.therapiebericht && "Therapiebericht"].filter(Boolean).join(", ")}
              </Def>
            </dl>
          </Card>

          <div className="flex flex-col gap-6">
            <Card className="p-6">
              <h2 className="mb-4 text-[17px] font-semibold">Kosten und Zuzahlung</h2>
              <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-[15px]">
                <dt className="text-muted-foreground">Preis je Einheit</dt><dd className="text-right tabular-nums">{eur(preisProEinheit(vo))}</dd>
                <dt className="text-muted-foreground">Behandlungskosten gesamt</dt><dd className="text-right tabular-nums">{eur(behandlungsKosten(vo))}</dd>
                {gkv && !zz.befreit && (<><dt className="text-muted-foreground">10 % Eigenanteil</dt><dd className="text-right tabular-nums">{eur(zz.prozent)}</dd><dt className="text-muted-foreground">Pauschale je Verordnung</dt><dd className="text-right tabular-nums">{eur(zz.pauschale)}</dd></>)}
                <dt className="font-medium">Zuzahlung</dt><dd className="text-right font-medium tabular-nums">{gkv ? eur(zz.summe) : "–"}</dd>
              </dl>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[15px]">
                {!gkv ? <Badge variant="neutral">keine gesetzliche Zuzahlung</Badge>
                  : zz.befreit ? <Badge variant="info">befreit{pat?.befreitBis ? ` bis ${datum(pat.befreitBis)}` : ""}</Badge>
                  : zahlung ? <><Badge variant="ok">bezahlt am {datum(zahlung.bezahltAm)}</Badge><span className="text-muted-foreground">{zahlung.zahlart}, Quittung {zahlung.quittungNr}</span></>
                  : <Badge variant="warn">offen</Badge>}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="mb-3 text-[17px] font-semibold">Abrechnung</h2>
              {sammel ? (
                <p className="text-[15px]">
                  Sammelabrechnung <span className="font-medium">{sammel.nr}</span> vom {datum(sammel.erstelltAm)}, Status:{" "}
                  <Badge variant={sammel.status === "bezahlt" ? "ok" : sammel.status === "übermittelt" ? "info" : "warn"}>{sammel.status}</Badge>
                  {sammel.bezahltAm ? <span className="text-muted-foreground"> am {datum(sammel.bezahltAm)}</span> : null}
                </p>
              ) : (
                <p className="text-[15px] text-muted-foreground">
                  {vo.status === "abgeschlossen" ? "Abrechnungsbereit, noch keiner Sammelabrechnung zugeordnet." : "Noch keiner Sammelabrechnung zugeordnet."}
                </p>
              )}
            </Card>
          </div>
        </div>

        <Card className="overflow-x-auto p-0">
          <h2 className="px-6 pb-3 pt-6 text-[17px] font-semibold">Termine dieser Verordnung</h2>
          {meine.length === 0 ? (
            <p className="px-6 pb-6 text-[15px] text-muted-foreground">
              {vo.einheitenHistorisch > 0 ? `${vo.einheitenHistorisch} Einheiten wurden vor dem aktuellen Kalenderzeitraum erbracht. ` : ""}Im Kalender sind keine Termine vorhanden.
            </p>
          ) : (
            <Table>
              <THead><TR><TH>Datum</TH><TH>Uhrzeit</TH><TH>Therapeut</TH><TH>Status</TH><TH>Dokumentation</TH></TR></THead>
              <TBody>
                {meine.map((t) => {
                  const offenDoku = !t.doku && (t.status === "erledigt" || t.status === "bestätigt") && t.start < jetzt;
                  return (
                    <TR key={t.id} className={offenDoku ? "cursor-pointer hover:bg-muted/60" : undefined} onClick={offenDoku ? () => navigate(`/dokumentation?termin=${t.id}`) : undefined}>
                      <TD className="whitespace-nowrap tabular-nums">{wochentag(t.start).slice(0, 2)}, {datum(t.start)}</TD>
                      <TD className="tabular-nums">{uhrzeit(t.start)} Uhr</TD>
                      <TD><TherapeutName id={t.therapeutId} /></TD>
                      <TD><TerminStatusBadge status={t.status} /></TD>
                      <TD>{t.doku ? <span className="text-[15px]">ja{t.doku.unterschrift ? ", unterschrieben" : ""}</span> : offenDoku ? <Link to={`/dokumentation?termin=${t.id}`} onClick={(e) => e.stopPropagation()} className="text-primary hover:underline">nein, jetzt dokumentieren</Link> : <span className="text-muted-foreground">nein</span>}</TD>
                    </TR>
                  );
                })}
              </TBody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  );
}

import { THERAPEUTEN } from "@/data/stammdaten";
function TherapeutName({ id }: { id: string }) {
  const t = THERAPEUTEN.find((x) => x.id === id);
  return <>{t ? `${t.vorname} ${t.nachname}` : "–"}</>;
}
