import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, LabelList } from "recharts";
import { useStore } from "@/store/AppStore";
import { PageHeader } from "@/components/common";
import { ChartCard, ChartTooltip, Legende } from "@/components/charts";
import { Card, CardContent } from "@/components/ui/card";
import { DIAGNOSEGRUPPEN, THERAPEUTEN } from "@/data/stammdaten";
import { addDays, datum, datumKurz, eur, num, pct, toDate } from "@/lib/format";
import { auslastung, CHART, kw } from "@/lib/kennzahlen";
import { cn } from "@/lib/utils";
import type { Diagnosegruppe } from "@/data/types";

const ZEITRAEUME = [
  { key: 4, label: "4 Wochen" },
  { key: 8, label: "8 Wochen" },
  { key: 13, label: "Quartal (13 Wochen)" },
  { key: 16, label: "16 Wochen" },
] as const;

const axisTick = { fill: CHART.achse, fontSize: 14 };
const pctFmt = (v: number) => pct(v);

export default function Auswertungen() {
  const { kennzahlen } = useStore();
  const [wochen, setWochen] = useState<number>(13);
  const daten = useMemo(() => kennzahlen.slice(-wochen), [kennzahlen, wochen]);
  const von = daten[0]?.wocheStart;
  const bis = daten.length ? addDays(toDate(daten[daten.length - 1].wocheStart), 4) : new Date();

  const wochenDaten = useMemo(
    () =>
      daten.map((k) => ({
        label: `KW ${kw(toDate(k.wocheStart))}`,
        zeitraum: `${datumKurz(k.wocheStart)}–${datumKurz(addDays(toDate(k.wocheStart), 4))}`,
        gkv: k.umsatzGkv,
        privat: k.umsatzPrivat,
        selbst: k.umsatzSelbst,
        absetzung: k.absetzungen / k.umsatzGkv,
        noShow: k.noShows / k.termine,
        absage: k.absagen / k.termine,
      })),
    [daten],
  );

  const sum = (f: (k: (typeof daten)[number]) => number) => daten.reduce((a, k) => a + f(k), 0);
  const umsatzGkv = sum((k) => k.umsatzGkv);
  const umsatzPrivat = sum((k) => k.umsatzPrivat);
  const umsatzSelbst = sum((k) => k.umsatzSelbst);
  const umsatz = umsatzGkv + umsatzPrivat + umsatzSelbst;
  const absetz = sum((k) => k.absetzungen);
  const termine = sum((k) => k.termine);
  const noShows = sum((k) => k.noShows);

  const auslastungDaten = THERAPEUTEN.map((t) => ({ name: `${t.vorname} ${t.nachname}`, wert: auslastung(daten, t.id) }));
  const gesamtAuslastung = (() => {
    const b = daten.reduce((a, k) => a + Object.values(k.belegtStd).reduce((x, y) => x + y, 0), 0);
    const c = daten.reduce((a, k) => a + Object.values(k.kapazitaetStd).reduce((x, y) => x + y, 0), 0);
    return c ? b / c : 0;
  })();

  const dgDaten = useMemo(() => {
    const m = {} as Record<Diagnosegruppe, number>;
    daten.forEach((k) => (Object.keys(k.diagnosegruppen) as Diagnosegruppe[]).forEach((g) => (m[g] = (m[g] ?? 0) + k.diagnosegruppen[g])));
    const total = Object.values(m).reduce((a, b) => a + b, 0) || 1;
    return (Object.keys(m) as Diagnosegruppe[])
      .map((g) => ({ code: g, label: `${g} · ${DIAGNOSEGRUPPEN.find((d) => d.code === g)?.text ?? ""}`, wert: m[g], anteil: m[g] / total }))
      .sort((a, b) => b.wert - a.wert);
  }, [daten]);

  return (
    <div>
      <PageHeader
        title="Auswertungen"
        description={von ? `Zeitraum ${datum(von)} bis ${datum(bis)} · ${daten.length} Wochen` : undefined}
        actions={
          <div className="flex rounded-md bg-card p-1" role="group" aria-label="Zeitraum">
            {ZEITRAEUME.map((z) => (
              <button
                key={z.key}
                onClick={() => setWochen(z.key)}
                className={cn("rounded-sm px-3 py-1.5 text-[15px] text-muted-foreground transition-colors hover:text-foreground", wochen === z.key && "bg-petrol-50 font-medium text-petrol-800")}
              >
                {z.label}
              </button>
            ))}
          </div>
        }
      />

      {/* Zusammenfassung als ruhiger Textblock statt Kachelreihe */}
      <Card className="mb-5">
        <CardContent className="grid gap-6 pt-5 sm:grid-cols-2 lg:grid-cols-5">
          <div><div className="text-sm text-muted-foreground">Umsatz gesamt</div><div className="text-[24px] font-semibold tabular-nums">{eur(umsatz)}</div><div className="text-sm text-muted-foreground">Ø {eur(umsatz / (daten.length || 1))} pro Woche</div></div>
          <div><div className="text-sm text-muted-foreground">Auslastung</div><div className="text-[24px] font-semibold tabular-nums">{pct(gesamtAuslastung)}</div><div className="text-sm text-muted-foreground">alle Therapeuten</div></div>
          <div><div className="text-sm text-muted-foreground">Behandlungen</div><div className="text-[24px] font-semibold tabular-nums">{num(termine)}</div><div className="text-sm text-muted-foreground">geplante Termine</div></div>
          <div><div className="text-sm text-muted-foreground">Absetzungsquote GKV</div><div className="text-[24px] font-semibold tabular-nums">{pct(absetz / (umsatzGkv || 1))}</div><div className="text-sm text-muted-foreground">{eur(absetz)} abgesetzt</div></div>
          <div><div className="text-sm text-muted-foreground">No-Show-Quote</div><div className={cn("text-[24px] font-semibold tabular-nums", noShows / termine > 0.05 && "text-bad")}>{pct(noShows / (termine || 1))}</div><div className="text-sm text-muted-foreground">{num(noShows)} nicht erschienen</div></div>
        </CardContent>
      </Card>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard
          className="xl:col-span-2"
          title="Umsatz nach Kostenträger"
          sub={`GKV ${eur(umsatzGkv)} · Privat/Beihilfe ${eur(umsatzPrivat)} · Selbstzahler ${eur(umsatzSelbst)}`}
          legend={<Legende items={[{ label: "GKV", color: CHART.gkv }, { label: "Privat / Beihilfe", color: CHART.privat }, { label: "Selbstzahler", color: CHART.selbst }]} />}
          table={{ cols: ["Woche", "GKV", "Privat / Beihilfe", "Selbstzahler", "Summe"], rows: wochenDaten.map((w) => [`${w.label} (${w.zeitraum})`, eur(w.gkv), eur(w.privat), eur(w.selbst), eur(w.gkv + w.privat + w.selbst)]) }}
        >
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wochenDaten} margin={{ top: 4, right: 4, left: 4, bottom: 0 }} barCategoryGap="22%">
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} interval="preserveStartEnd" />
                <YAxis tickLine={false} axisLine={false} width={64} tick={axisTick} tickFormatter={(v) => `${(v / 1000).toLocaleString("de-DE")} T€`} />
                <Tooltip cursor={{ fill: "rgba(31,111,120,0.06)" }} content={<ChartTooltip format={eur} />} />
                <Bar dataKey="gkv" name="GKV" stackId="u" fill={CHART.gkv} stroke="#fff" strokeWidth={2} />
                <Bar dataKey="privat" name="Privat / Beihilfe" stackId="u" fill={CHART.privat} stroke="#fff" strokeWidth={2} />
                <Bar dataKey="selbst" name="Selbstzahler" stackId="u" fill={CHART.selbst} stroke="#fff" strokeWidth={2} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Auslastung pro Therapeut"
          sub="Belegte Behandlungszeit im Verhältnis zur Sollzeit"
          table={{ cols: ["Therapeut", "Auslastung"], rows: auslastungDaten.map((a) => [a.name, pct(a.wert)]) }}
        >
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={auslastungDaten} layout="vertical" margin={{ top: 0, right: 56, left: 0, bottom: 0 }} barCategoryGap="28%">
                <CartesianGrid horizontal={false} stroke={CHART.grid} />
                <XAxis type="number" domain={[0, 1]} tickFormatter={(v) => pct(v)} tickLine={false} axisLine={false} tick={axisTick} />
                <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={124} tick={{ ...axisTick, fill: "#19292C" }} />
                <Tooltip cursor={{ fill: "rgba(31,111,120,0.06)" }} content={<ChartTooltip format={pctFmt} />} />
                <Bar dataKey="wert" name="Auslastung" fill={CHART.einzel} radius={[0, 4, 4, 0]}>
                  <LabelList dataKey="wert" position="right" formatter={(v: unknown) => pct(Number(v))} style={{ fill: "#19292C", fontSize: 14 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Top-Diagnosegruppen"
          sub="Anteil an allen Behandlungen"
          table={{ cols: ["Diagnosegruppe", "Behandlungen", "Anteil"], rows: dgDaten.map((d) => [d.label, num(d.wert), pct(d.anteil)]) }}
        >
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dgDaten} layout="vertical" margin={{ top: 0, right: 56, left: 0, bottom: 0 }} barCategoryGap="22%">
                <CartesianGrid horizontal={false} stroke={CHART.grid} />
                <XAxis type="number" tickLine={false} axisLine={false} tick={axisTick} />
                <YAxis type="category" dataKey="code" tickLine={false} axisLine={false} width={40} tick={{ ...axisTick, fill: "#19292C" }} />
                <Tooltip cursor={{ fill: "rgba(31,111,120,0.06)" }} content={<ChartTooltip format={(v) => `${num(v)} Behandlungen`} />} labelFormatter={() => ""} />
                <Bar dataKey="wert" name="Behandlungen" fill={CHART.einzel} radius={[0, 4, 4, 0]}>
                  <LabelList dataKey="anteil" position="right" formatter={(v: unknown) => pct(Number(v))} style={{ fill: "#19292C", fontSize: 14 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">WS Wirbelsäule · EX Extremitäten · ZN ZNS · LY Lymphabfluss · CS chron. Schmerz · PN periphere Nerven · AT Atmung</p>
        </ChartCard>

        <ChartCard
          title="No-Show- und Absagequote"
          sub="Anteil an geplanten Terminen je Woche"
          legend={<Legende items={[{ label: "No-Shows", color: CHART.gkv }, { label: "Absagen", color: CHART.privat }]} />}
          table={{ cols: ["Woche", "No-Shows", "Absagen"], rows: wochenDaten.map((w) => [w.label, pct(w.noShow), pct(w.absage)]) }}
        >
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={wochenDaten} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} interval="preserveStartEnd" />
                <YAxis tickLine={false} axisLine={false} width={48} tick={axisTick} tickFormatter={(v) => pct(v)} domain={[0, "auto"]} />
                <Tooltip cursor={{ stroke: CHART.achse, strokeDasharray: "3 3" }} content={<ChartTooltip format={pctFmt} />} />
                <Line type="monotone" dataKey="noShow" name="No-Shows" stroke={CHART.gkv} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }} />
                <Line type="monotone" dataKey="absage" name="Absagen" stroke={CHART.privat} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Absetzungsquote GKV"
          sub="Von Krankenkassen gekürzte Beträge im Verhältnis zum GKV-Umsatz"
          table={{ cols: ["Woche", "Absetzungsquote"], rows: wochenDaten.map((w) => [w.label, pct(w.absetzung)]) }}
        >
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={wochenDaten} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={CHART.grid} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} interval="preserveStartEnd" />
                <YAxis tickLine={false} axisLine={false} width={48} tick={axisTick} tickFormatter={(v) => pct(v)} domain={[0, "auto"]} />
                <Tooltip cursor={{ stroke: CHART.achse, strokeDasharray: "3 3" }} content={<ChartTooltip format={pctFmt} />} />
                <Line type="monotone" dataKey="absetzung" name="Absetzungsquote" stroke={CHART.einzel} strokeWidth={2} dot={false} activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Häufigste Gründe in der Praxis: fehlende Unterschrift, Frist überschritten, Frequenz nicht eingehalten.</p>
        </ChartCard>
      </div>
    </div>
  );
}
