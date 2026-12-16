import { useState, type ReactNode } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, CalendarPlus, FilePlus2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, PageHeader, RechnungStatusBadge, TerminStatusBadge, VersicherungBadge, VoStatusBadge } from "@/components/common";
import { PatientForm } from "@/components/patient/PatientForm";
import { KOSTENTRAEGER, THERAPEUTEN } from "@/data/stammdaten";
import type { Patient } from "@/data/types";
import { alter, datum, eur, isoDay, isoLocal, uhrzeit } from "@/lib/format";
import { einheitenVerbraucht, zuzahlungBetrag } from "@/lib/rules";
import { useStore } from "@/store/AppStore";

const TABS = ["stammdaten", "versicherung", "verordnungen", "termine", "dokumentation", "rechnungen", "einwilligungen"] as const;
type Tab = (typeof TABS)[number];

function Definition({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
      {items.map((i) => (
        <div key={i.label}>
          <dt className="text-sm text-muted-foreground">{i.label}</dt>
          <dd className="mt-0.5 text-[15px]">{i.value || <span className="text-muted-foreground">nicht erfasst</span>}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const store = useStore();
  const { termine, verordnungen, rechnungen, zuzahlungen, updatePatient } = store;
  const p = store.patient(id);
  const [bearbeiten, setBearbeiten] = useState(false);

  if (!p) {
    return (
      <EmptyState
        title="Patient nicht gefunden"
        text="Dieser Eintrag existiert nicht (mehr). Eventuell wurde die Demo zurückgesetzt."
        action={<Button asChild variant="outline"><Link to="/patienten"><ArrowLeft className="h-4 w-4" />Zur Patientenliste</Link></Button>}
      />
    );
  }

  const tabParam = params.get("tab") as Tab | null;
  const tab: Tab = tabParam && TABS.includes(tabParam) ? tabParam : "stammdaten";
  const kt = KOSTENTRAEGER.find((k) => k.id === p.kostentraegerId);
  const meineVo = verordnungen.filter((v) => v.patientId === p.id).sort((a, b) => b.ausstellungsdatum.localeCompare(a.ausstellungsdatum));
  const meineTermine = termine.filter((t) => t.patientId === p.id).sort((a, b) => a.start.localeCompare(b.start));
  const jetzt = isoLocal(new Date());
  const kommende = meineTermine.filter((t) => t.start >= jetzt);
  const vergangene = meineTermine.filter((t) => t.start < jetzt).reverse();
  const dokus = meineTermine.filter((t) => t.doku).reverse();
  const meineRechnungen = rechnungen.filter((r) => r.patientId === p.id);
  const zuzahlungsZeilen = meineVo
    .map((v) => ({ v, betrag: zuzahlungBetrag(v, p), z: zuzahlungen.find((x) => x.verordnungId === v.id) }))
    .filter((x) => x.betrag > 0 && x.v.status !== "neu");
  const terminTherapeut = (tid: string) => THERAPEUTEN.find((t) => t.id === tid);
  const heute = isoDay(new Date());

  const wechsleTab = (t: string) => {
    const n = new URLSearchParams(params);
    n.set("tab", t);
    setParams(n, { replace: true });
  };

  const einwilligung = (key: keyof Patient["einwilligungen"], label: string, erteilt: boolean) => {
    updatePatient(p.id, {
      einwilligungen: { ...p.einwilligungen, [key]: erteilt ? { erteilt: true, datum: heute } : { erteilt: false } },
    });
    toast.success(erteilt ? `${label}: erteilt am ${datum(heute)}` : `${label}: widerrufen`);
  };

  const terminZeile = (t: (typeof meineTermine)[number]) => (
    <TR key={t.id}>
      <TD className="whitespace-nowrap">{datum(t.start)}, {uhrzeit(t.start)}</TD>
      <TD>{t.heilmittel}</TD>
      <TD>{terminTherapeut(t.therapeutId)?.nachname ?? "–"}</TD>
      <TD>{store.verordnung(t.verordnungId)?.nr ?? "–"}</TD>
      <TD><TerminStatusBadge status={t.status} /></TD>
      <TD className="text-right"><Link className="text-primary hover:underline" to={`/kalender?datum=${t.start.slice(0, 10)}&termin=${t.id}`}>Im Kalender</Link></TD>
    </TR>
  );
  const terminKopf = (
    <THead>
      <TR><TH>Zeitpunkt</TH><TH>Heilmittel</TH><TH>Therapeut</TH><TH>Verordnung</TH><TH>Status</TH><TH /></TR>
    </THead>
  );

  return (
    <div>
      <Link to="/patienten" className="mb-3 inline-flex items-center gap-1.5 text-[15px] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />Alle Patienten
      </Link>
      <PageHeader
        title={`${p.nachname}, ${p.vorname}`}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="tabular-nums">{p.nr}</span>
            <span aria-hidden>·</span>
            <span>{alter(p.geburtsdatum)} Jahre, geboren am {datum(p.geburtsdatum)}</span>
            <VersicherungBadge art={p.versicherung} />
            {p.zuzahlungsbefreit && <Badge variant="ok">Zuzahlung befreit</Badge>}
          </span>
        }
        actions={
          <>
            <Button variant="outline" onClick={() => navigate("/kalender")}><CalendarPlus className="h-4 w-4" />Termin planen</Button>
            <Button onClick={() => navigate(`/verordnungen/neu?patient=${p.id}`)}><FilePlus2 className="h-4 w-4" />Verordnung erfassen</Button>
          </>
        }
      />

      <Tabs value={tab} onValueChange={wechsleTab}>
        <TabsList>
          <TabsTrigger value="stammdaten">Stammdaten</TabsTrigger>
          <TabsTrigger value="versicherung">Versicherung</TabsTrigger>
          <TabsTrigger value="verordnungen">Verordnungen ({meineVo.length})</TabsTrigger>
          <TabsTrigger value="termine">Termine</TabsTrigger>
          <TabsTrigger value="dokumentation">Dokumentation</TabsTrigger>
          <TabsTrigger value="rechnungen">Rechnungen</TabsTrigger>
          <TabsTrigger value="einwilligungen">Einwilligungen</TabsTrigger>
        </TabsList>

        <TabsContent value="stammdaten">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Stammdaten und Kontakt</CardTitle>
              <Button variant="outline" size="sm" onClick={() => setBearbeiten(true)}><Pencil className="h-4 w-4" />Bearbeiten</Button>
            </CardHeader>
            <CardContent>
              <Definition
                items={[
                  { label: "Anrede", value: p.anrede },
                  { label: "Name", value: `${p.vorname} ${p.nachname}` },
                  { label: "Geburtsdatum", value: `${datum(p.geburtsdatum)} (${alter(p.geburtsdatum)} Jahre)` },
                  { label: "Patientennummer", value: p.nr },
                  { label: "Anschrift", value: p.strasse ? `${p.strasse}, ${p.plz} ${p.ort}` : `${p.plz} ${p.ort}` },
                  { label: "Telefon", value: p.telefon },
                  { label: "E-Mail", value: p.email },
                  { label: "Hausarzt", value: p.hausarzt },
                  { label: "Angelegt am", value: datum(p.angelegtAm) },
                  { label: "Notiz", value: p.notiz },
                ]}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="versicherung">
          <Card>
            <CardHeader><CardTitle>Versicherung und Zuzahlung</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-6">
              <Definition
                items={[
                  { label: "Versicherungsart", value: <VersicherungBadge art={p.versicherung} /> },
                  { label: "Kostenträger", value: kt?.name },
                  { label: "IK-Nummer", value: kt && kt.ik !== "—" ? kt.ik : undefined },
                  { label: "Versichertennummer", value: p.versichertenNr },
                ]}
              />
              {p.versicherung === "GKV" ? (
                <div className="flex flex-wrap items-center gap-4 rounded-lg bg-muted/60 p-4">
                  <Switch
                    id="befreit"
                    checked={p.zuzahlungsbefreit}
                    onCheckedChange={(c) => {
                      updatePatient(p.id, { zuzahlungsbefreit: c, befreitBis: c ? p.befreitBis : undefined });
                      toast.success(c ? "Zuzahlungsbefreiung eingetragen" : "Zuzahlungsbefreiung entfernt");
                    }}
                  />
                  <Label htmlFor="befreit">Von der Zuzahlung befreit</Label>
                  {p.zuzahlungsbefreit && (
                    <div className="flex items-center gap-2">
                      <Label htmlFor="befreit-bis" className="font-normal text-muted-foreground">gültig bis</Label>
                      <Input
                        id="befreit-bis" type="date" className="w-44" value={p.befreitBis ?? ""}
                        onChange={(e) => updatePatient(p.id, { befreitBis: e.target.value || undefined })}
                      />
                    </div>
                  )}
                  <p className="basis-full text-sm text-muted-foreground">
                    {p.zuzahlungsbefreit
                      ? `Befreit${p.befreitBis ? ` bis ${datum(p.befreitBis)}` : ""}. Zuzahlungen werden automatisch mit 0,00 € berechnet.`
                      : "Nicht befreit. Je Verordnung fallen 10 % der Behandlungskosten plus 15,00 € an."}
                  </p>
                </div>
              ) : (
                <p className="text-[15px] text-muted-foreground">Für {p.versicherung} fällt keine gesetzliche Zuzahlung an.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="verordnungen">
          {meineVo.length === 0 ? (
            <EmptyState title="Noch keine Verordnung" text="Für diesen Patienten wurde noch keine Verordnung erfasst."
              action={<Button onClick={() => navigate(`/verordnungen/neu?patient=${p.id}`)}>Verordnung erfassen</Button>} />
          ) : (
            <Card className="p-2">
              <Table>
                <THead><TR><TH>Nr.</TH><TH>Ausgestellt</TH><TH>Heilmittel</TH><TH>Diagnose</TH><TH className="w-56">Fortschritt</TH><TH>Status</TH><TH /></TR></THead>
                <TBody>
                  {meineVo.map((v) => {
                    const used = Math.min(einheitenVerbraucht(v, termine), v.einheiten);
                    return (
                      <TR key={v.id}>
                        <TD className="whitespace-nowrap font-medium">{v.nr}</TD>
                        <TD className="whitespace-nowrap">{datum(v.ausstellungsdatum)}</TD>
                        <TD>{v.heilmittel ?? "–"}</TD>
                        <TD>{v.icd10}{v.diagnosegruppe ? ` · ${v.diagnosegruppe}` : ""}</TD>
                        <TD>
                          <div className="flex flex-col gap-1">
                            <Progress value={used} max={v.einheiten} tone={used >= v.einheiten ? "ok" : "primary"} />
                            <span className="text-sm text-muted-foreground">{used} von {v.einheiten} Einheiten</span>
                          </div>
                        </TD>
                        <TD><VoStatusBadge status={v.status} /></TD>
                        <TD className="text-right"><Link className="text-primary hover:underline" to={`/verordnungen/${v.id}`}>Öffnen</Link></TD>
                      </TR>
                    );
                  })}
                </TBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="termine">
          <div className="flex flex-col gap-5">
            <Card>
              <CardHeader><CardTitle>Kommende Termine ({kommende.length})</CardTitle></CardHeader>
              <CardContent>
                {kommende.length ? <Table>{terminKopf}<TBody>{kommende.map(terminZeile)}</TBody></Table>
                  : <p className="text-[15px] text-muted-foreground">Keine kommenden Termine. Über „Termin planen“ lässt sich eine Serie aus einer Verordnung erzeugen.</p>}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Vergangene Termine ({vergangene.length})</CardTitle></CardHeader>
              <CardContent>
                {vergangene.length ? <Table>{terminKopf}<TBody>{vergangene.map(terminZeile)}</TBody></Table>
                  : <p className="text-[15px] text-muted-foreground">Noch keine vergangenen Termine.</p>}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="dokumentation">
          {dokus.length === 0 ? (
            <EmptyState title="Noch nichts dokumentiert" text="Dokumentierte Behandlungen erscheinen hier, sobald ein Termin dokumentiert und unterschrieben wurde." />
          ) : (
            <Card className="p-2">
              <Table>
                <THead><TR><TH>Datum</TH><TH>Therapeut</TH><TH>Schmerz</TH><TH>Kurznotiz</TH><TH>Unterschrift</TH><TH /></TR></THead>
                <TBody>
                  {dokus.map((t) => (
                    <TR key={t.id}>
                      <TD className="whitespace-nowrap">{datum(t.start)}</TD>
                      <TD>{terminTherapeut(t.therapeutId)?.nachname}</TD>
                      <TD className="whitespace-nowrap tabular-nums">{t.doku!.schmerzVorher} → {t.doku!.schmerzNachher}</TD>
                      <TD className="max-w-xs truncate">{t.doku!.notiz}</TD>
                      <TD>{t.doku!.unterschrift ? <Badge variant="ok">ja</Badge> : <Badge variant="neutral">nein</Badge>}</TD>
                      <TD className="text-right"><Link className="text-primary hover:underline" to={`/dokumentation?termin=${t.id}`}>Ansehen</Link></TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="rechnungen">
          <div className="flex flex-col gap-5">
            <Card>
              <CardHeader><CardTitle>Privatrechnungen</CardTitle></CardHeader>
              <CardContent>
                {meineRechnungen.length ? (
                  <Table>
                    <THead><TR><TH>Nr.</TH><TH>Datum</TH><TH>Fällig</TH><TH className="text-right">Betrag</TH><TH>Status</TH><TH /></TR></THead>
                    <TBody>
                      {meineRechnungen.map((r) => (
                        <TR key={r.id}>
                          <TD className="font-medium">{r.nr}</TD>
                          <TD>{datum(r.datum)}</TD>
                          <TD>{datum(r.faelligAm)}</TD>
                          <TD className="text-right tabular-nums">{eur(r.positionen.reduce((s, x) => s + x.anzahl * x.einzelpreis, 0))}</TD>
                          <TD><RechnungStatusBadge status={r.status} mahnstufe={r.mahnstufe} /></TD>
                          <TD className="text-right"><Link className="text-primary hover:underline" to="/abrechnung?tab=privat">Abrechnung</Link></TD>
                        </TR>
                      ))}
                    </TBody>
                  </Table>
                ) : <p className="text-[15px] text-muted-foreground">Keine Privatrechnungen vorhanden.</p>}
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Zuzahlungen</CardTitle></CardHeader>
              <CardContent>
                {zuzahlungsZeilen.length ? (
                  <Table>
                    <THead><TR><TH>Verordnung</TH><TH className="text-right">Betrag</TH><TH>Status</TH><TH>Bezahlt am</TH><TH /></TR></THead>
                    <TBody>
                      {zuzahlungsZeilen.map(({ v, betrag, z }) => (
                        <TR key={v.id}>
                          <TD className="font-medium">{v.nr}</TD>
                          <TD className="text-right tabular-nums">{eur(betrag)}</TD>
                          <TD>{z ? <Badge variant="ok">bezahlt</Badge> : <Badge variant="warn">offen</Badge>}</TD>
                          <TD>{z ? datum(z.bezahltAm) : "–"}</TD>
                          <TD className="text-right"><Link className="text-primary hover:underline" to={`/abrechnung?tab=zuzahlung&vo=${v.id}`}>Zur Zuzahlung</Link></TD>
                        </TR>
                      ))}
                    </TBody>
                  </Table>
                ) : <p className="text-[15px] text-muted-foreground">{p.versicherung !== "GKV" ? "Keine gesetzliche Zuzahlung bei dieser Versicherungsart." : p.zuzahlungsbefreit ? "Befreit: keine Zuzahlungen." : "Noch keine Zuzahlungen."}</p>}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="einwilligungen">
          <Card>
            <CardHeader><CardTitle>Einwilligungen</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-4">
              {([
                ["dsgvo", "Datenschutz-Einwilligung (DSGVO)"],
                ["sms", "Terminerinnerung per SMS"],
                ["email", "Kontakt per E-Mail"],
              ] as const).map(([key, label]) => {
                const e = p.einwilligungen[key];
                return (
                  <div key={key} className="flex items-start gap-3">
                    <Checkbox id={`ew-${key}`} checked={e.erteilt} className="mt-0.5" onCheckedChange={(c) => einwilligung(key, label, c === true)} />
                    <div>
                      <Label htmlFor={`ew-${key}`} className="font-normal">{label}</Label>
                      <p className="text-sm text-muted-foreground">{e.erteilt ? `Erteilt am ${e.datum ? datum(e.datum) : "–"}` : "Nicht erteilt"}</p>
                    </div>
                  </div>
                );
              })}
              <p className="mt-2 text-sm text-muted-foreground">Änderungen werden protokolliert.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={bearbeiten} onOpenChange={setBearbeiten}>
        <DialogContent wide>
          <DialogHeader>
            <DialogTitle>Stammdaten bearbeiten</DialogTitle>
            <DialogDescription>{p.nachname}, {p.vorname} · {p.nr}</DialogDescription>
          </DialogHeader>
          <PatientForm
            mode="bearbeiten"
            initial={p}
            onCancel={() => setBearbeiten(false)}
            onSubmit={(d) => {
              updatePatient(p.id, d);
              setBearbeiten(false);
              toast.success("Stammdaten gespeichert");
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
