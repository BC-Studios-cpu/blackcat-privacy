import { Check, Minus, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/common";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { HAUSBESUCH_ZUSCHLAG, KOSTENTRAEGER, PRAXIS, PREISE, RAEUME, SCHICHTEN, THERAPEUTEN, ZUZAHLUNG_PAUSCHALE } from "@/data/stammdaten";
import { eur } from "@/lib/format";

const zeit = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;

function DL({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-[200px_1fr]">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-[15px] text-muted-foreground">{k}</dt>
          <dd className="text-[15px]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const RECHTE: { bereich: string; inhaber: boolean; therapeut: boolean | "eigene"; empfang: boolean | "lesen" }[] = [
  { bereich: "Übersicht", inhaber: true, therapeut: true, empfang: true },
  { bereich: "Patienten-Stammdaten", inhaber: true, therapeut: "eigene", empfang: true },
  { bereich: "Verordnungen erfassen", inhaber: true, therapeut: true, empfang: true },
  { bereich: "Terminkalender", inhaber: true, therapeut: "eigene", empfang: true },
  { bereich: "Behandlungsdokumentation", inhaber: true, therapeut: "eigene", empfang: false },
  { bereich: "Zuzahlung kassieren", inhaber: true, therapeut: false, empfang: true },
  { bereich: "GKV-Abrechnung & Rechnungen", inhaber: true, therapeut: false, empfang: "lesen" },
  { bereich: "Auswertungen & Umsätze", inhaber: true, therapeut: false, empfang: false },
  { bereich: "Einstellungen", inhaber: true, therapeut: false, empfang: false },
];

function Recht({ v }: { v: boolean | string }) {
  if (v === true) return <Check className="h-4 w-4 text-ok" aria-label="ja" />;
  if (v === false) return <Minus className="h-4 w-4 text-muted-foreground" aria-label="nein" />;
  return <span className="text-sm text-muted-foreground">{v === "eigene" ? "nur eigene" : "nur lesen"}</span>;
}

export default function Einstellungen() {
  return (
    <div>
      <PageHeader title="Einstellungen" description="Ansicht der Praxisstammdaten. In der Demo nicht bearbeitbar." />
      <Tabs defaultValue="praxis">
        <TabsList>
          <TabsTrigger value="praxis">Praxisdaten</TabsTrigger>
          <TabsTrigger value="team">Therapeuten</TabsTrigger>
          <TabsTrigger value="raeume">Räume</TabsTrigger>
          <TabsTrigger value="preise">Preisliste</TabsTrigger>
          <TabsTrigger value="rollen">Rollen & Rechte</TabsTrigger>
          <TabsTrigger value="datenschutz">Datenschutz</TabsTrigger>
        </TabsList>

        <TabsContent value="praxis">
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Praxis</CardTitle></CardHeader>
              <CardContent>
                <DL rows={[["Name", PRAXIS.name], ["Inhaber/in", PRAXIS.inhaber], ["Anschrift", `${PRAXIS.strasse}, ${PRAXIS.plzOrt}`], ["Telefon", PRAXIS.telefon], ["E-Mail", PRAXIS.email], ["Öffnungszeiten", PRAXIS.oeffnungszeiten]]} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Abrechnung</CardTitle></CardHeader>
              <CardContent>
                <DL rows={[["IK-Nummer", PRAXIS.ik], ["Steuernummer", PRAXIS.steuernr], ["Umsatzsteuer", "befreit nach § 4 Nr. 14 UStG"], ["Bank", PRAXIS.bank], ["IBAN", PRAXIS.iban], ["Abrechnungszentrum", "[Name Abrechnungszentrum] · Datenaustausch nach § 302 SGB V"]]} />
              </CardContent>
            </Card>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Werte in eckigen Klammern sind Platzhalter und werden mit den echten Praxisdaten ersetzt.</p>
        </TabsContent>

        <TabsContent value="team">
          <Card>
            <CardContent className="pt-3">
              <Table>
                <THead><TR><TH>Name</TH><TH>Funktion</TH><TH>Qualifikationen</TH><TH>Wochenstunden</TH><TH>Behandlungszeit</TH><TH>Raum</TH></TR></THead>
                <TBody>
                  {THERAPEUTEN.map((t) => {
                    const s = SCHICHTEN[t.id];
                    return (
                      <TR key={t.id}>
                        <TD><span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: t.farbe }} />{t.vorname} {t.nachname}</span></TD>
                        <TD>{t.rolle}</TD>
                        <TD><div className="flex flex-wrap gap-1">{t.qualifikationen.map((q) => <Badge key={q} variant="neutral">{q}</Badge>)}</div></TD>
                        <TD className="tabular-nums">{t.wochenstunden} Std.</TD>
                        <TD className="tabular-nums">Mo–Do {zeit(s.von)}–{zeit(s.bis)}, Fr bis {zeit(s.freitagBis)}</TD>
                        <TD>{RAEUME.find((r) => r.id === s.raumId)?.name}</TD>
                      </TR>
                    );
                  })}
                </TBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="raeume">
          <Card>
            <CardContent className="pt-3">
              <Table>
                <THead><TR><TH>Raum</TH><TH>Ausstattung</TH><TH>Belegt durch</TH></TR></THead>
                <TBody>
                  {RAEUME.map((r) => (
                    <TR key={r.id}>
                      <TD className="font-medium">{r.name}</TD>
                      <TD>{r.ausstattung}</TD>
                      <TD>{THERAPEUTEN.filter((t) => SCHICHTEN[t.id].raumId === r.id).map((t) => `${t.vorname} ${t.nachname} (${zeit(SCHICHTEN[t.id].von)}–${zeit(SCHICHTEN[t.id].bis)})`).join(", ")}</TD>
                    </TR>
                  ))}
                  <TR><TD className="font-medium">Hausbesuch</TD><TD>mobil, Fahrzeug der Praxis</TD><TD>nach Verordnung</TD></TR>
                </TBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preise">
          <Card>
            <CardHeader>
              <CardTitle>Preisliste Physiotherapie</CardTitle>
              <p className="text-sm text-muted-foreground">GKV-Vergütung laut Bundesrahmenvertrag, Privatsätze laut Praxis. Alle Werte in der Demo beispielhaft.</p>
            </CardHeader>
            <CardContent>
              <Table>
                <THead><TR><TH>Kürzel</TH><TH>Leistung</TH><TH>Regelbehandlungszeit</TH><TH className="text-right">GKV</TH><TH className="text-right">Privat / Selbstzahler</TH></TR></THead>
                <TBody>
                  {PREISE.map((p) => (
                    <TR key={p.code}>
                      <TD className="font-medium">{p.code}</TD>
                      <TD>{p.bezeichnung}</TD>
                      <TD>{p.dauer}</TD>
                      <TD className="text-right tabular-nums">{eur(p.gkv)}</TD>
                      <TD className="text-right tabular-nums">{eur(p.privat)}</TD>
                    </TR>
                  ))}
                  <TR>
                    <TD className="font-medium">HB</TD><TD>Hausbesuch (Zuschlag je Einheit)</TD><TD>–</TD>
                    <TD className="text-right tabular-nums">{eur(HAUSBESUCH_ZUSCHLAG.gkv)}</TD><TD className="text-right tabular-nums">{eur(HAUSBESUCH_ZUSCHLAG.privat)}</TD>
                  </TR>
                </TBody>
              </Table>
              <div className="mt-5 rounded-md bg-muted px-4 py-3 text-[15px]">
                Zuzahlung GKV (Regel ab 01.01.2027): 10 % der Behandlungskosten zuzüglich {eur(ZUZAHLUNG_PAUSCHALE)} je Verordnung. Befreite Patienten zahlen nichts.
              </div>
            </CardContent>
          </Card>
          <Card className="mt-5">
            <CardHeader><CardTitle>Kostenträger</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <THead><TR><TH>Name</TH><TH>Art</TH><TH>IK-Nummer</TH></TR></THead>
                <TBody>
                  {KOSTENTRAEGER.map((k) => (
                    <TR key={k.id}><TD>{k.name}</TD><TD><Badge variant={k.typ === "GKV" ? "default" : "info"}>{k.typ}</Badge></TD><TD className="tabular-nums">{k.ik}</TD></TR>
                  ))}
                </TBody>
              </Table>
              <p className="mt-3 text-sm text-muted-foreground">IK-Nummern sind Demo-Werte.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rollen">
          <Card>
            <CardHeader>
              <CardTitle>Rollen & Rechte</CardTitle>
              <p className="text-sm text-muted-foreground">Die Rolle lässt sich in der Demo oben rechts umschalten.</p>
            </CardHeader>
            <CardContent>
              <Table>
                <THead><TR><TH>Bereich</TH><TH>Praxisinhaber</TH><TH>Therapeut</TH><TH>Empfang</TH></TR></THead>
                <TBody>
                  {RECHTE.map((r) => (
                    <TR key={r.bereich}>
                      <TD>{r.bereich}</TD>
                      <TD><Recht v={r.inhaber} /></TD>
                      <TD><Recht v={r.therapeut} /></TD>
                      <TD><Recht v={r.empfang} /></TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="datenschutz">
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-primary" />Hosting & Verträge</CardTitle></CardHeader>
              <CardContent>
                <DL rows={[
                  ["Hosting", "Rechenzentrum in der EU (Deutschland)"],
                  ["Verschlüsselung", "TLS bei Übertragung, verschlüsselte Speicherung"],
                  ["Auftragsverarbeitung", "AV-Vertrag nach Art. 28 DSGVO mit dem Anbieter"],
                  ["Abrechnungszentrum", "AV-Vertrag, Datenübermittlung nach § 302 SGB V"],
                  ["SMS-Versand", "nur mit Einwilligung, Anbieter mit Sitz in der EU"],
                  ["Datensicherung", "täglich, Aufbewahrung 30 Tage"],
                ]} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Aufbewahrung & Protokollierung</CardTitle></CardHeader>
              <CardContent>
                <DL rows={[
                  ["Behandlungsdokumentation", "10 Jahre nach Abschluss der Behandlung (§ 630f BGB)"],
                  ["Abrechnungsunterlagen", "10 Jahre (steuerliche Aufbewahrungspflicht)"],
                  ["Zugriffsprotokoll", "jeder Zugriff auf Patientendaten wird mit Benutzer, Zeit und Aktion protokolliert"],
                  ["Einwilligungen", "DSGVO, SMS und E-Mail je Patient mit Datum hinterlegt"],
                  ["Löschkonzept", "automatische Prüfung nach Ablauf der Fristen"],
                ]} />
              </CardContent>
            </Card>
            <Card className="lg:col-span-2">
              <CardHeader><CardTitle>Zugriffsprotokoll (Auszug)</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <THead><TR><TH>Zeitpunkt</TH><TH>Benutzer</TH><TH>Aktion</TH><TH>Datensatz</TH></TR></THead>
                  <TBody>
                    {[
                      ["heute, 08:02", "Empfang", "Anmeldung", "–"],
                      ["heute, 08:14", "K. Lehmann", "Dokumentation gelesen", "Patient P-10036"],
                      ["heute, 09:41", "Empfang", "Zuzahlung gebucht", "Verordnung VO-2026-0322"],
                      ["heute, 10:05", "J. Becker", "Dokumentation erstellt", "Patient P-10071"],
                      ["heute, 10:30", "Praxisinhaber", "Auswertung geöffnet", "–"],
                    ].map((r) => (
                      <TR key={r.join()}>{r.map((c, i) => <TD key={i} className={i === 0 ? "tabular-nums" : ""}>{c}</TD>)}</TR>
                    ))}
                  </TBody>
                </Table>
                <p className="mt-3 text-sm text-muted-foreground">Beispieleinträge zur Veranschaulichung.</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
