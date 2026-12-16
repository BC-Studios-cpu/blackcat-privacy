import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, MessageSquare, PenLine, UserPlus, FilePlus2 } from "lucide-react";
import { useStore } from "@/store/AppStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader, TerminStatusBadge } from "@/components/common";
import { ChartTooltip, Legende } from "@/components/charts";
import { THERAPEUTEN } from "@/data/stammdaten";
import { datum, diffDays, eur, isoDay, pct, uhrzeit, wochentag, MONATE } from "@/lib/format";
import { behandlungsbeginn, einheitenVerbraucht, fristEnde, zuzahlungBetrag } from "@/lib/rules";
import { auslastung, CHART, laufendeWoche, monatsUmsaetze } from "@/lib/kennzahlen";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const s = useStore();
  const { termine, patienten, verordnungen, zuzahlungen, kennzahlen, rolle, aktiverTherapeutId } = s;
  const navigate = useNavigate();
  const heute = isoDay(new Date());
  const jetzt = new Date();
  const zeigeFinanzen = rolle === "inhaber";
  const zeigeZuzahlung = rolle !== "therapeut";

  const heutige = useMemo(
    () => termine.filter((t) => t.start.startsWith(heute) && (rolle !== "therapeut" || t.therapeutId === aktiverTherapeutId)),
    [termine, heute, rolle, aktiverTherapeutId],
  );
  const erledigt = heutige.filter((t) => t.status === "erledigt").length;
  const ausstehend = heutige.filter((t) => t.status === "bestätigt" || t.status === "offen").length;

  // Verordnungen mit Handlungsbedarf
  const fristListe = useMemo(() => {
    const out: { id: string; nr: string; patientId: string; text: string; tone: "bad" | "warn"; sort: number }[] = [];
    verordnungen.forEach((v) => {
      if (v.status === "neu" && !behandlungsbeginn(v, termine)) {
        const rest = diffDays(fristEnde(v), jetzt);
        if (rest < 0) out.push({ id: v.id, nr: v.nr, patientId: v.patientId, text: `Frist abgelaufen am ${datum(fristEnde(v))}`, tone: "bad", sort: rest });
        else if (rest <= 7) out.push({ id: v.id, nr: v.nr, patientId: v.patientId, text: `Beginn bis ${datum(fristEnde(v))} · noch ${rest} ${rest === 1 ? "Tag" : "Tage"}`, tone: "warn", sort: rest });
      }
      if (v.status === "in Behandlung") {
        const used = einheitenVerbraucht(v, termine);
        if (used >= v.einheiten) out.push({ id: v.id, nr: v.nr, patientId: v.patientId, text: `Alle ${v.einheiten} Einheiten verbraucht`, tone: "warn", sort: 50 });
      }
      if (v.status === "neu" && !v.leitsymptomatik) out.push({ id: v.id, nr: v.nr, patientId: v.patientId, text: "Pflichtangabe fehlt: Leitsymptomatik", tone: "bad", sort: 60 });
    });
    return out.sort((a, b) => a.sort - b.sort);
  }, [verordnungen, termine]);

  // Offene Zuzahlungen
  const offeneZz = useMemo(() => {
    const bezahlt = new Set(zuzahlungen.map((z) => z.verordnungId));
    return verordnungen
      .filter((v) => v.status !== "neu" && !bezahlt.has(v.id))
      .map((v) => ({ v, p: patienten.find((p) => p.id === v.patientId), betrag: zuzahlungBetrag(v, patienten.find((p) => p.id === v.patientId)) }))
      .filter((x) => x.betrag > 0)
      .sort((a, b) => b.betrag - a.betrag);
  }, [verordnungen, zuzahlungen, patienten]);
  const summeZz = offeneZz.reduce((a, b) => a + b.betrag, 0);

  // Umsatz & Ausfall
  const lw = useMemo(() => laufendeWoche(termine, patienten, verordnungen), [termine, patienten, verordnungen]);
  const monate = useMemo(() => monatsUmsaetze(kennzahlen, lw).slice(-4), [kennzahlen, lw]);
  const aktMonat = monate[monate.length - 1];
  const vorMonat = monate[monate.length - 2];
  const letzte4 = kennzahlen.slice(-4);
  const t4 = letzte4.reduce((a, k) => a + k.termine, 0) + lw.termine;
  const ns4 = letzte4.reduce((a, k) => a + k.noShows, 0) + lw.noShows;
  const ab4 = letzte4.reduce((a, k) => a + k.absagen, 0) + lw.absagen;

  const tagLabel = `${wochentag(jetzt)}, ${datum(jetzt)}`;

  return (
    <div>
      <PageHeader
        title="Übersicht"
        description={`${tagLabel} · ${heutige.length} Termine heute`}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate("/verordnungen/neu")}><FilePlus2 />Verordnung erfassen</Button>
            {rolle !== "therapeut" && <Button onClick={() => navigate("/patienten?neu=1")}><UserPlus />Neuer Patient</Button>}
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-3">
        {/* Heutige Termine */}
        <Card className="xl:col-span-2">
          <CardHeader className="flex-row items-baseline justify-between">
            <CardTitle>Termine heute</CardTitle>
            <span className="text-sm text-muted-foreground">{erledigt} erledigt · {ausstehend} ausstehend</span>
          </CardHeader>
          <CardContent className="px-2 pb-3">
            {heutige.length === 0 && <p className="px-3 py-6 text-[15px] text-muted-foreground">Heute sind keine Termine geplant.</p>}
            <ul className="max-h-[420px] overflow-y-auto">
              {heutige.map((t) => {
                const th = THERAPEUTEN.find((x) => x.id === t.therapeutId)!;
                const vergangen = new Date(t.start).getTime() < jetzt.getTime();
                const kannDoku = vergangen && !t.doku && (t.status === "bestätigt" || t.status === "offen" || t.status === "erledigt");
                return (
                  <li key={t.id} className="group flex items-center gap-3 rounded-md px-3 py-2 hover:bg-muted/60">
                    <span className="w-12 shrink-0 text-[15px] font-medium tabular-nums">{uhrzeit(t.start)}</span>
                    <span className="h-8 w-1 shrink-0 rounded-full" style={{ background: th.farbe }} title={`${th.vorname} ${th.nachname}`} />
                    <div className="min-w-0 flex-1">
                      <Link to={`/patienten/${t.patientId}`} className="block truncate text-[15px] font-medium hover:underline">{s.patientName(t.patientId)}</Link>
                      <span className="text-sm text-muted-foreground">{t.heilmittel} · {t.dauerMin} Min. · {th.vorname} {th.nachname}</span>
                    </div>
                    {t.smsGesendetAm && <MessageSquare className="h-4 w-4 text-muted-foreground" aria-label="SMS-Erinnerung gesendet" />}
                    <TerminStatusBadge status={t.status} />
                    {kannDoku && rolle !== "empfang" ? (
                      <Button size="sm" variant="outline" onClick={() => navigate(`/dokumentation?termin=${t.id}`)}><PenLine />Dokumentieren</Button>
                    ) : (
                      <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={() => navigate(`/kalender?datum=${heute}&termin=${t.id}`)}>Öffnen</Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        {/* Auslastung */}
        <Card>
          <CardHeader>
            <CardTitle>Auslastung pro Therapeut</CardTitle>
            <p className="text-sm text-muted-foreground">Belegte Behandlungszeit, letzte 4 Wochen</p>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {THERAPEUTEN.map((th) => {
              const a = auslastung(letzte4, th.id);
              const heuteN = termine.filter((t) => t.start.startsWith(heute) && t.therapeutId === th.id && t.status !== "abgesagt").length;
              return (
                <div key={th.id}>
                  <div className="mb-1.5 flex items-baseline justify-between text-[15px]">
                    <span>{th.vorname} {th.nachname}</span>
                    <span className="font-medium tabular-nums">{pct(a)}</span>
                  </div>
                  <div className="h-3 w-full rounded-sm bg-muted">
                    <div className="h-full rounded-sm" style={{ width: `${a * 100}%`, background: CHART.einzel }} />
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">{heuteN} Termine heute · {th.wochenstunden} Std./Woche</div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Fristen */}
        <Card className={cn(zeigeZuzahlung ? "xl:col-span-2" : "xl:col-span-3")}>
          <CardHeader className="flex-row items-baseline justify-between">
            <CardTitle>Verordnungen mit Handlungsbedarf</CardTitle>
            <Link to="/verordnungen" className="flex items-center gap-1 text-sm text-primary hover:underline">Alle Verordnungen <ArrowRight className="h-3.5 w-3.5" /></Link>
          </CardHeader>
          <CardContent className="px-2 pb-3">
            {fristListe.length === 0 && <p className="px-3 py-4 text-[15px] text-muted-foreground">Keine Fristen in den nächsten 7 Tagen.</p>}
            <ul>
              {fristListe.map((f, i) => (
                <li key={f.id + i}>
                  <Link to={`/verordnungen/${f.id}`} className="flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-muted/60">
                    <span className={cn("h-2 w-2 shrink-0 rounded-full", f.tone === "bad" ? "bg-bad" : "bg-warn")} />
                    <span className="w-32 shrink-0 text-[15px] tabular-nums text-muted-foreground">{f.nr}</span>
                    <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{s.patientName(f.patientId)}</span>
                    <Badge variant={f.tone}>{f.text}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Offene Zuzahlungen */}
        {zeigeZuzahlung && (
          <Card>
            <CardHeader className="flex-row items-baseline justify-between">
              <CardTitle>Offene Zuzahlungen</CardTitle>
              <span className="text-[15px] font-semibold tabular-nums">{eur(summeZz)}</span>
            </CardHeader>
            <CardContent className="px-2 pb-3">
              <p className="px-3 pb-2 text-sm text-muted-foreground">{offeneZz.length} Verordnungen · 10 % + 15,00 € je Verordnung</p>
              <ul>
                {offeneZz.slice(0, 5).map(({ v, betrag }) => (
                  <li key={v.id}>
                    <Link to={`/abrechnung?tab=zuzahlung&vo=${v.id}`} className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-muted/60">
                      <span className="min-w-0 flex-1 truncate text-[15px]">{s.patientName(v.patientId)}</span>
                      <span className="text-[15px] tabular-nums">{eur(betrag)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {offeneZz.length > 5 && (
                <Link to="/abrechnung?tab=zuzahlung" className="mt-1 flex items-center gap-1 px-3 text-sm text-primary hover:underline">Alle {offeneZz.length} anzeigen <ArrowRight className="h-3.5 w-3.5" /></Link>
              )}
            </CardContent>
          </Card>
        )}

        {/* Umsatz */}
        {zeigeFinanzen && aktMonat && (
          <Card className="xl:col-span-2">
            <CardHeader className="flex-row flex-wrap items-baseline justify-between gap-2">
              <div>
                <CardTitle>Umsatz {MONATE[new Date().getMonth()]}</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">bis heute, nach Kostenträger · Vormonat {eur(vorMonat?.gesamt ?? 0)}</p>
              </div>
              <span className="text-[26px] font-semibold tabular-nums">{eur(aktMonat.gesamt)}</span>
            </CardHeader>
            <CardContent>
              <div className="mb-4 grid grid-cols-3 gap-4 text-[15px]">
                {[
                  { l: "GKV", v: aktMonat.gkv, c: CHART.gkv },
                  { l: "Privat / Beihilfe", v: aktMonat.privat, c: CHART.privat },
                  { l: "Selbstzahler", v: aktMonat.selbst, c: CHART.selbst },
                ].map((x) => (
                  <div key={x.l} className="flex flex-col">
                    <span className="flex items-center gap-1.5 text-muted-foreground"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: x.c }} />{x.l}</span>
                    <span className="font-semibold tabular-nums">{eur(x.v)}</span>
                    <span className="text-sm text-muted-foreground">{pct(x.v / (aktMonat.gesamt || 1))}</span>
                  </div>
                ))}
              </div>
              <div className="h-[190px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monate.map((m) => ({ ...m, label: m.label.split(" ")[0] }))} margin={{ top: 4, right: 4, left: 4, bottom: 0 }} barCategoryGap="30%">
                    <CartesianGrid vertical={false} stroke={CHART.grid} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: CHART.achse, fontSize: 14 }} />
                    <YAxis tickLine={false} axisLine={false} width={64} tick={{ fill: CHART.achse, fontSize: 14 }} tickFormatter={(v) => `${(v / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 })} T€`} tickCount={5} allowDecimals={false} />
                    <Tooltip cursor={{ fill: "rgba(31,111,120,0.06)" }} content={<ChartTooltip format={eur} />} />
                    <Bar dataKey="gkv" name="GKV" stackId="u" fill={CHART.gkv} stroke="#fff" strokeWidth={2} />
                    <Bar dataKey="privat" name="Privat / Beihilfe" stackId="u" fill={CHART.privat} stroke="#fff" strokeWidth={2} />
                    <Bar dataKey="selbst" name="Selbstzahler" stackId="u" fill={CHART.selbst} stroke="#fff" strokeWidth={2} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2"><Legende items={[{ label: "GKV", color: CHART.gkv }, { label: "Privat / Beihilfe", color: CHART.privat }, { label: "Selbstzahler", color: CHART.selbst }]} /></div>
            </CardContent>
          </Card>
        )}

        {/* Ausfallquote */}
        <Card className={cn(!zeigeFinanzen && "xl:col-span-3")}>
          <CardHeader>
            <CardTitle>Ausfallquote</CardTitle>
            <p className="text-sm text-muted-foreground">Letzte 4 Wochen und laufende Woche · {t4} Termine</p>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-[15px]">No-Shows</span>
                <span className={cn("text-[26px] font-semibold tabular-nums", ns4 / t4 > 0.05 ? "text-bad" : "")}>{pct(ns4 / (t4 || 1))}</span>
              </div>
              <p className="text-sm text-muted-foreground">{ns4} Termine ohne Absage nicht wahrgenommen</p>
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-[15px]">Kurzfristige Absagen</span>
                <span className="text-[26px] font-semibold tabular-nums">{pct(ab4 / (t4 || 1))}</span>
              </div>
              <p className="text-sm text-muted-foreground">{ab4} Absagen</p>
            </div>
            <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
              SMS-Erinnerungen am Vortag senken die No-Show-Quote. {patienten.filter((p) => p.einwilligungen.sms.erteilt).length} von {patienten.length} Patienten haben eingewilligt.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
