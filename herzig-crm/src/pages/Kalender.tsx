import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { CalendarPlus, ChevronLeft, ChevronRight, FileText, MessageSquare } from "lucide-react";
import { PageHeader, TERMIN_STATUS_STYLE } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/store/AppStore";
import { RAEUME, SCHICHTEN, THERAPEUTEN } from "@/data/stammdaten";
import { istGeschlossen } from "@/data/generate";
import type { Termin, TerminStatus } from "@/data/types";
import { addDays, datum, datumKurz, isoDay, startOfWeek, toDate, WOCHENTAGE_KURZ } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  END_MIN, NSLOTS, SLOT_H, SLOT_MIN, START_MIN, hatKonflikt, isoKW, kurzName, lanes, minutesOf, makeIso, naechsterWerktag, tagesEnde, timeLabel,
} from "@/components/kalender/helpers";
import { TerminDetailDialog } from "@/components/kalender/TerminDetailDialog";
import { TerminAnlegenDialog, type AnlegenVorgabe } from "@/components/kalender/TerminAnlegenDialog";
import { SerieDialog } from "@/components/kalender/SerieDialog";

interface Col { key: string; label: string; therapeutId?: string; raumId?: string; farbe?: string }
const HEADER_DAY = 30, HEADER_SUB = 26;
const LEGENDE: TerminStatus[] = ["bestätigt", "offen", "abgesagt", "no-show", "erledigt"];
const hatSlot = (s: number) => START_MIN + s * SLOT_MIN;

export default function Kalender() {
  const st = useStore();
  const [params, setParams] = useSearchParams();
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [ansicht, setAnsicht] = useState<"therapeut" | "raum">("therapeut");
  const [filter, setFilter] = useState<string>(st.rolle === "therapeut" ? st.aktiverTherapeutId : "alle");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [anlegen, setAnlegen] = useState<AnlegenVorgabe | null>(null);
  const [serie, setSerie] = useState<{ open: boolean; voId?: string }>({ open: false });
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropKey, setDropKey] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string[]>([]);
  const [now, setNow] = useState(() => new Date());
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setFilter(st.rolle === "therapeut" ? st.aktiverTherapeutId : "alle"); }, [st.rolle, st.aktiverTherapeutId]);
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(i); }, []);

  const markieren = useCallback((ids: string[]) => {
    setHighlight(ids);
    window.setTimeout(() => setHighlight([]), 2200);
  }, []);

  // URL-Verträge
  useEffect(() => {
    const serieId = params.get("serie");
    const tid = params.get("termin");
    const dat = params.get("datum");
    if (!serieId && !tid && !dat) return;
    if (serieId) setSerie({ open: true, voId: serieId });
    if (dat && /^\d{4}-\d{2}-\d{2}$/.test(dat)) setWeekStart(startOfWeek(toDate(dat)));
    if (tid) {
      const t = st.termine.find((x) => x.id === tid);
      if (t) {
        setWeekStart(startOfWeek(toDate(t.start)));
        setFilter((f) => (f !== "alle" && f !== t.therapeutId ? "alle" : f));
        setDetailId(t.id);
        markieren([t.id]);
      }
    }
    setParams({}, { replace: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  // Anfangs-Scrollposition
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const n = new Date();
    const m = n.getHours() * 60 + n.getMinutes();
    const ziel = m >= START_MIN && m <= END_MIN ? m - 60 : 7.5 * 60;
    el.scrollTop = Math.max(0, ((ziel - START_MIN) / SLOT_MIN) * SLOT_H);
  }, []);

  const tage = useMemo(() => [0, 1, 2, 3, 4].map((i) => addDays(weekStart, i)), [weekStart]);
  const heuteIso = isoDay(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const wochenTermine = useMemo(() => {
    const von = isoDay(tage[0]), bis = isoDay(tage[4]);
    return st.termine.filter((t) => {
      const d = t.start.slice(0, 10);
      return d >= von && d <= bis && (filter === "alle" || t.therapeutId === filter);
    });
  }, [st.termine, tage, filter]);

  const cols = useMemo<Col[]>(() => {
    if (ansicht === "therapeut") {
      if (filter !== "alle") {
        const t = THERAPEUTEN.find((x) => x.id === filter)!;
        return [{ key: t.id, label: `${t.vorname} ${t.nachname}`, therapeutId: t.id, farbe: t.farbe }];
      }
      return THERAPEUTEN.map((t) => ({ key: t.id, label: t.kuerzel, therapeutId: t.id, farbe: t.farbe }));
    }
    const c: Col[] = RAEUME.map((r) => ({ key: r.id, label: r.name, raumId: r.id }));
    if (wochenTermine.some((t) => t.raumId === "hb")) c.push({ key: "hb", label: "Hausbesuch", raumId: "hb" });
    return c;
  }, [ansicht, filter, wochenTermine]);

  const gruppen = useMemo(() => {
    const m = new Map<string, Termin[]>();
    wochenTermine.forEach((t) => {
      const k = `${t.start.slice(0, 10)}|${ansicht === "therapeut" ? (filter !== "alle" ? filter : t.therapeutId) : t.raumId}`;
      (m.get(k) ?? m.set(k, []).get(k)!).push(t);
    });
    const l = new Map<string, { lane: number; count: number }>();
    m.forEach((v) => lanes(v).forEach((x, id) => l.set(id, x)));
    return { m, l };
  }, [wochenTermine, ansicht, filter]);

  const colMin = ansicht === "raum" ? 66 : filter !== "alle" ? 200 : 52;
  const kompakt = colMin < 80;

  const verschieben = (day: string, colKey: string, slot: number) => {
    const t = st.termine.find((x) => x.id === dragId);
    setDragId(null); setDropKey(null);
    if (!t) return;
    const col = cols.find((c) => c.key === colKey);
    if (!col) return;
    const start = hatSlot(slot);
    const d = toDate(day);
    const therapeutId = ansicht === "therapeut" ? col.therapeutId! : t.therapeutId;
    const raumId = ansicht === "therapeut" ? (t.raumId === "hb" ? "hb" : SCHICHTEN[therapeutId]?.raumId ?? t.raumId) : col.raumId!;
    if (istGeschlossen(d) === "geschlossen") return void toast.error("Verschieben nicht möglich: Praxis an diesem Tag geschlossen");
    if (start + t.dauerMin > tagesEnde(d)) return void toast.error("Verschieben nicht möglich: Termin würde nach Praxisschluss enden");
    const k = hatKonflikt(st.termine, therapeutId, day, start, t.dauerMin, t.id);
    if (k) return void toast.error(`Verschieben nicht möglich: ${THERAPEUTEN.find((x) => x.id === therapeutId)?.vorname} ist um ${timeLabel(minutesOf(k.start))} Uhr belegt (${kurzName(st.patient(k.patientId))})`);
    if (t.start === makeIso(day, start) && therapeutId === t.therapeutId && raumId === t.raumId) return;
    st.moveTermin(t.id, makeIso(day, start), therapeutId, raumId);
    toast.success(`Termin verschoben auf ${WOCHENTAGE_KURZ[d.getDay()]}, ${datum(d)}, ${timeLabel(start)} Uhr`);
    markieren([t.id]);
  };

  const smsMorgen = () => {
    const tag = naechsterWerktag(new Date());
    const dayIso = isoDay(tag);
    const ids = st.termine
      .filter((t) => t.start.slice(0, 10) === dayIso && (t.status === "bestätigt" || t.status === "offen") && st.patient(t.patientId)?.einwilligungen.sms.erteilt)
      .map((t) => t.id);
    if (!ids.length) return void toast.info(`Für ${datum(tag)} gibt es keine Termine mit SMS-Einwilligung`);
    st.smsSenden(ids);
    toast.success(`${ids.length} SMS-Erinnerungen für ${WOCHENTAGE_KURZ[tag.getDay()]}, ${datum(tag)} gesendet (Demo: kein echter Versand)`);
  };

  const neuVorgabe = (day: string, slot: number, c: Col) => {
    const therapeutId = c.therapeutId ?? THERAPEUTEN.find((t) => SCHICHTEN[t.id]?.raumId === c.raumId)?.id ?? THERAPEUTEN[0].id;
    const raumId = c.raumId ?? SCHICHTEN[therapeutId]?.raumId ?? "r1";
    setAnlegen({ day, min: hatSlot(slot), therapeutId, raumId });
  };

  const bodyH = NSLOTS * SLOT_H;
  const kw = isoKW(weekStart);

  return (
    <div className="min-w-0">
      <PageHeader
        title="Terminkalender"
        description="Termine per Drag & Drop verschieben, freien Slot anklicken zum Anlegen."
        actions={
          <>
            <Button variant="outline" onClick={smsMorgen}><MessageSquare /> SMS-Erinnerungen für morgen senden</Button>
            <Button onClick={() => setSerie({ open: true })}><CalendarPlus /> Serientermine aus Verordnung</Button>
          </>
        }
      />

      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex items-center gap-1">
          <Button variant="outline" onClick={() => setWeekStart(startOfWeek(new Date()))}>Heute</Button>
          <Button variant="outline" size="icon" aria-label="Vorherige Woche" onClick={() => setWeekStart(addDays(weekStart, -7))}><ChevronLeft /></Button>
          <Button variant="outline" size="icon" aria-label="Nächste Woche" onClick={() => setWeekStart(addDays(weekStart, 7))}><ChevronRight /></Button>
        </div>
        <p className="min-w-[13rem] text-[17px] font-medium tabular-nums">KW {kw} · {datumKurz(tage[0])}–{datum(tage[4])}</p>
        <div className="flex rounded-md bg-muted p-0.5" role="group" aria-label="Ansicht">
          {(["therapeut", "raum"] as const).map((a) => (
            <button
              key={a}
              onClick={() => setAnsicht(a)}
              aria-pressed={ansicht === a}
              className={cn("rounded-sm px-3 py-1.5 text-[15px] transition-colors", ansicht === a ? "bg-card font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {a === "therapeut" ? "Nach Therapeut" : "Nach Raum"}
            </button>
          ))}
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-56" aria-label="Therapeut filtern"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="alle">Alle Therapeuten</SelectItem>
            {THERAPEUTEN.map((t) => <SelectItem key={t.id} value={t.id}>{t.vorname} {t.nachname}</SelectItem>)}
          </SelectContent>
        </Select>
        <ul className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {LEGENDE.map((s) => (
            <li key={s} className="flex items-center gap-1.5">
              <span className={cn("h-3 w-3 rounded-sm border-l-4", TERMIN_STATUS_STYLE[s].block.replace(/\bline-through\b|text-\S+/g, ""))} />
              {TERMIN_STATUS_STYLE[s].label}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg bg-card">
        <div ref={scrollRef} className="h-[calc(100vh-17rem)] min-h-[460px] w-full overflow-auto rounded-lg">
          <div className="flex min-w-max" style={{ width: "100%" }}>
            {/* Zeitachse */}
            <div className="sticky left-0 z-30 w-14 shrink-0 bg-card">
              <div className="sticky top-0 z-30 bg-card" style={{ height: HEADER_DAY + HEADER_SUB }} />
              <div className="relative" style={{ height: bodyH }}>
                {Array.from({ length: NSLOTS / 2 }, (_, h) => (
                  <span key={h} className="absolute right-2 -translate-y-1/2 text-xs text-muted-foreground tabular-nums" style={{ top: h * 2 * SLOT_H + (h === 0 ? 8 : 0) }}>
                    {timeLabel(START_MIN + h * 60)}
                  </span>
                ))}
              </div>
            </div>

            {tage.map((tag) => {
              const day = isoDay(tag);
              const zu = istGeschlossen(tag);
              const heute = day === heuteIso;
              const basis = cols.length * colMin;
              return (
                <div key={day} className={cn("flex flex-col border-l border-border", heute && "bg-petrol-50/60")} style={{ flex: `${cols.length} 1 ${basis}px`, minWidth: basis }}>
                  <div className="sticky top-0 z-20 bg-card">
                    <div className={cn("flex items-center px-2 text-[15px] font-medium", heute ? "bg-petrol-50 text-petrol-800" : "")} style={{ height: HEADER_DAY }}>
                      {WOCHENTAGE_KURZ[tag.getDay()]} {datumKurz(tag)}
                    </div>
                    <div className="flex bg-card" style={{ height: HEADER_SUB }}>
                      {cols.map((c) => (
                        <div key={c.key} className="flex flex-1 items-center gap-1.5 truncate border-l border-border/60 px-2 text-sm text-muted-foreground first:border-l-0">
                          {c.farbe && <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: c.farbe }} />}
                          <span className="truncate">{c.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="relative flex" style={{ height: bodyH }}>
                    {cols.map((c) => {
                      const liste = gruppen.m.get(`${day}|${c.key}`) ?? [];
                      const dropHier = dropKey?.startsWith(`${day}|${c.key}|`) ? Number(dropKey.split("|")[2]) : null;
                      const gezogen = dragId ? st.termine.find((x) => x.id === dragId) : undefined;
                      return (
                        <div key={c.key} className="relative flex-1 border-l border-border/60 first:border-l-0">
                          {Array.from({ length: NSLOTS }, (_, s) => (
                            <div
                              key={s}
                              onClick={() => neuVorgabe(day, s, c)}
                              onDragOver={(e) => { if (dragId) { e.preventDefault(); const k = `${day}|${c.key}|${s}`; if (k !== dropKey) setDropKey(k); } }}
                              onDrop={(e) => { e.preventDefault(); verschieben(day, c.key, s); }}
                              className={cn("cursor-pointer hover:bg-petrol-50", s % 2 === 0 ? "border-t border-border/70" : "border-t border-border/30")}
                              style={{ height: SLOT_H }}
                              title={`${timeLabel(hatSlot(s))} Uhr – Termin anlegen`}
                            />
                          ))}
                          {dropHier !== null && gezogen && (
                            <div
                              className="pointer-events-none absolute inset-x-0.5 z-10 rounded-sm border-2 border-petrol-500 bg-petrol-100/70"
                              style={{ top: dropHier * SLOT_H, height: Math.max(SLOT_H, (gezogen.dauerMin / SLOT_MIN) * SLOT_H) }}
                            />
                          )}
                          {liste.map((t) => {
                            const ln = gruppen.l.get(t.id) ?? { lane: 0, count: 1 };
                            const top = ((minutesOf(t.start) - START_MIN) / SLOT_MIN) * SLOT_H;
                            const h = (t.dauerMin / SLOT_MIN) * SLOT_H - 2;
                            const ziehbar = t.status !== "abgesagt" && t.status !== "erledigt";
                            const pat = st.patient(t.patientId);
                            return (
                              <button
                                key={t.id}
                                draggable={ziehbar}
                                onDragStart={(e) => { e.dataTransfer.setData("text/plain", t.id); e.dataTransfer.effectAllowed = "move"; setDragId(t.id); }}
                                onDragEnd={() => { setDragId(null); setDropKey(null); }}
                                onClick={(e) => { e.stopPropagation(); setDetailId(t.id); }}
                                className={cn(
                                  "absolute z-[5] overflow-hidden rounded-sm border-l-[3px] py-0.5 text-left text-xs leading-[14px] transition-opacity",
                                  kompakt ? "px-1" : "px-1.5",
                                  TERMIN_STATUS_STYLE[t.status].block,
                                  ziehbar ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
                                  dragId && "pointer-events-none",
                                  dragId === t.id && "opacity-40",
                                  highlight.includes(t.id) && "ring-2 ring-petrol-600 ring-offset-1",
                                )}
                                style={{ top: top + 1, height: h, left: `calc(${(ln.lane / ln.count) * 100}% + 2px)`, width: `calc(${100 / ln.count}% - 4px)` }}
                                title={`${timeLabel(minutesOf(t.start))} · ${pat ? `${pat.vorname} ${pat.nachname}` : ""} · ${t.heilmittel}`}
                              >
                                <span className="flex items-center justify-between gap-1">
                                  <span className="truncate font-medium">{kompakt ? pat?.nachname ?? "" : kurzName(pat)}</span>
                                  <span className={cn("flex shrink-0 items-center gap-0.5", kompakt && "hidden")}>
                                    {t.smsGesendetAm && <MessageSquare className="h-3 w-3" aria-label="SMS gesendet" />}
                                    {t.doku && <FileText className="h-3 w-3" aria-label="Dokumentiert" />}
                                  </span>
                                </span>
                                <span className="block truncate">{kompakt ? t.heilmittel : `${timeLabel(minutesOf(t.start))} · ${t.heilmittel}`}</span>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}

                    {zu === "geschlossen" && (
                      <div className="absolute inset-0 z-[8] flex items-start justify-center bg-muted/95 pt-24 text-center text-[15px] text-muted-foreground">
                        Feiertag – Praxis geschlossen
                      </div>
                    )}
                    {zu === "halbtags" && (
                      <div
                        className="absolute inset-x-0 bottom-0 z-[8] flex items-start justify-center pt-4 text-[15px] text-muted-foreground"
                        style={{
                          top: ((12 * 60 - START_MIN) / SLOT_MIN) * SLOT_H,
                          backgroundColor: "hsl(var(--muted) / 0.95)",
                          backgroundImage: "repeating-linear-gradient(135deg, transparent 0 8px, rgba(0,0,0,0.04) 8px 16px)",
                        }}
                      >
                        ab 12:00 geschlossen
                      </div>
                    )}
                    {heute && !zu && nowMin >= START_MIN && nowMin <= END_MIN && (
                      <div className="pointer-events-none absolute inset-x-0 z-[9] h-px bg-petrol-600" style={{ top: ((nowMin - START_MIN) / SLOT_MIN) * SLOT_H }}>
                        <span className="absolute -left-0.5 -top-[3px] h-[7px] w-[7px] rounded-sm bg-petrol-600" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <TerminDetailDialog terminId={detailId} onClose={() => setDetailId(null)} />
      <TerminAnlegenDialog
        vorgabe={anlegen}
        onClose={() => setAnlegen(null)}
        onCreated={(t) => {
          setFilter((f) => (f !== "alle" && f !== t.therapeutId ? "alle" : f));
          markieren([t.id]);
        }}
      />
      <SerieDialog
        open={serie.open}
        voId={serie.voId}
        onClose={() => setSerie({ open: false })}
        onCreated={(ids, first, th) => {
          setWeekStart(startOfWeek(toDate(first)));
          setFilter((f) => (f !== "alle" && f !== th ? "alle" : f));
          markieren(ids);
        }}
      />
    </div>
  );
}
