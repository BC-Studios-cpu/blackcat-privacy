import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutGrid, Users, FileText, CalendarDays, ClipboardPen, Receipt, BarChart3, Settings, Search, RotateCcw, Menu, X,
} from "lucide-react";
import { Toaster, toast } from "sonner";
import { useStore } from "@/store/AppStore";
import { cn } from "@/lib/utils";
import { PRAXIS, ROLLEN_LABEL, THERAPEUTEN } from "@/data/stammdaten";
import { ZUGRIFF } from "./common";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { datum, uhrzeit, wochentag } from "@/lib/format";
import type { Rolle } from "@/data/types";

const NAV = [
  { to: "/", label: "Übersicht", icon: LayoutGrid, bereich: "dashboard" },
  { to: "/patienten", label: "Patienten", icon: Users, bereich: "patienten" },
  { to: "/verordnungen", label: "Verordnungen", icon: FileText, bereich: "verordnungen" },
  { to: "/kalender", label: "Terminkalender", icon: CalendarDays, bereich: "kalender" },
  { to: "/dokumentation", label: "Dokumentation", icon: ClipboardPen, bereich: "dokumentation" },
  { to: "/abrechnung", label: "Abrechnung", icon: Receipt, bereich: "abrechnung" },
  { to: "/auswertungen", label: "Auswertungen", icon: BarChart3, bereich: "auswertungen" },
  { to: "/einstellungen", label: "Einstellungen", icon: Settings, bereich: "einstellungen" },
] as const;

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
        <rect width="34" height="34" rx="5" fill="#1F6F78" />
        <path d="M10 9v16M24 9v16M10 17h14" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <div className="leading-tight">
        <div className="text-[17px] font-semibold text-foreground">Herzig</div>
        <div className="text-sm text-muted-foreground">Physiotherapie</div>
      </div>
    </div>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { rolle } = useStore();
  return (
    <nav className="flex h-full flex-col gap-1 px-3 py-5">
      <div className="px-2 pb-6">
        <Logo />
      </div>
      {NAV.filter((n) => ZUGRIFF[n.bereich].includes(rolle)).map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.to === "/"}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] font-medium text-foreground/75 transition-colors hover:bg-card/70 hover:text-foreground",
              isActive && "bg-card text-petrol-800 hover:bg-card",
            )
          }
        >
          <n.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
          {n.label}
        </NavLink>
      ))}
      <div className="mt-auto px-3 pt-6 text-sm text-muted-foreground">
        <div>{PRAXIS.oeffnungszeiten}</div>
        <div className="mt-1">Demo-Version · erfundene Daten</div>
      </div>
    </nav>
  );
}

function GlobalSearch() {
  const { patienten, verordnungen, termine, patientName } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); inputRef.current?.focus(); }
    };
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, []);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    const out: { gruppe: string; label: string; sub: string; to: string }[] = [];
    patienten
      .filter((p) => `${p.vorname} ${p.nachname} ${p.nachname}, ${p.vorname} ${p.nr}`.toLowerCase().includes(s))
      .slice(0, 5)
      .forEach((p) => out.push({ gruppe: "Patienten", label: `${p.nachname}, ${p.vorname}`, sub: `${p.nr} · ${p.versicherung}`, to: `/patienten/${p.id}` }));
    verordnungen
      .filter((v) => `${v.nr} ${v.icd10} ${v.icd10Text} ${patientName(v.patientId)}`.toLowerCase().includes(s))
      .slice(0, 4)
      .forEach((v) => out.push({ gruppe: "Verordnungen", label: `${v.nr} · ${v.heilmittel ?? "–"}`, sub: `${patientName(v.patientId)} · ${v.icd10}`, to: `/verordnungen/${v.id}` }));
    const now = new Date().toISOString().slice(0, 10);
    termine
      .filter((t) => t.start.slice(0, 10) >= now && patientName(t.patientId).toLowerCase().includes(s))
      .slice(0, 4)
      .forEach((t) => out.push({ gruppe: "Termine", label: `${wochentag(t.start)}, ${datum(t.start)} · ${uhrzeit(t.start)} Uhr`, sub: `${patientName(t.patientId)} · ${t.heilmittel}`, to: `/kalender?datum=${t.start.slice(0, 10)}&termin=${t.id}` }));
    return out;
  }, [q, patienten, verordnungen, termine, patientName]);

  const go = (to: string) => { navigate(to); setQ(""); setOpen(false); inputRef.current?.blur(); };

  return (
    <div ref={ref} className="relative w-full max-w-xl">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          if (e.key === "Enter" && results[active]) go(results[active].to);
          if (e.key === "Escape") setOpen(false);
        }}
        placeholder="Patient, Verordnung oder Termin suchen"
        aria-label="Suche"
        className="h-10 w-full rounded-md border border-input bg-card pl-9 pr-16 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-sm bg-muted px-1.5 text-sm text-muted-foreground md:block">Strg K</kbd>
      {open && q.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-12 z-40 max-h-[70vh] overflow-y-auto rounded-md border border-border bg-popover py-1 shadow-[0_8px_24px_rgba(15,42,45,0.12)]">
          {results.length === 0 && <div className="px-4 py-3 text-[15px] text-muted-foreground">Keine Treffer für „{q}“</div>}
          {results.map((r, i) => (
            <div key={r.to + i}>
              {(i === 0 || results[i - 1].gruppe !== r.gruppe) && <div className="px-4 pb-1 pt-2 text-sm font-medium text-muted-foreground">{r.gruppe}</div>}
              <button
                onMouseEnter={() => setActive(i)}
                onClick={() => go(r.to)}
                className={cn("flex w-full flex-col items-start px-4 py-2 text-left", i === active && "bg-muted")}
              >
                <span className="text-[15px] font-medium">{r.label}</span>
                <span className="text-sm text-muted-foreground">{r.sub}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Layout() {
  const { rolle, setRolle, reset, aktiverTherapeutId, setAktiverTherapeut } = useStore();
  const [mobileNav, setMobileNav] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 bg-sidebar lg:block print:hidden">
        <Sidebar />
      </aside>
      {mobileNav && (
        <div className="fixed inset-0 z-50 lg:hidden print:hidden">
          <div className="absolute inset-0 bg-[#0F2A2D]/40" onClick={() => setMobileNav(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 bg-sidebar">
            <button className="absolute right-3 top-4 p-1" onClick={() => setMobileNav(false)} aria-label="Menü schließen"><X className="h-5 w-5" /></button>
            <Sidebar onNavigate={() => setMobileNav(false)} />
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 bg-background/95 px-4 backdrop-blur-0 md:px-8 print:hidden">
          <button className="rounded-md p-2 hover:bg-muted lg:hidden" onClick={() => setMobileNav(true)} aria-label="Menü öffnen">
            <Menu className="h-5 w-5" />
          </button>
          <GlobalSearch />
          <div className="ml-auto flex items-center gap-2">
            <Select value={rolle} onValueChange={(v) => { setRolle(v as Rolle); toast(`Rolle gewechselt: ${ROLLEN_LABEL[v as Rolle]}`); }}>
              <SelectTrigger className="h-10 w-[170px]" aria-label="Rolle">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {(Object.keys(ROLLEN_LABEL) as Rolle[]).map((r) => (
                  <SelectItem key={r} value={r}>{ROLLEN_LABEL[r]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {rolle === "therapeut" && (
              <Select value={aktiverTherapeutId} onValueChange={setAktiverTherapeut}>
                <SelectTrigger className="hidden h-10 w-[170px] md:flex" aria-label="Angemeldet als">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {THERAPEUTEN.map((t) => <SelectItem key={t.id} value={t.id}>{t.vorname} {t.nachname}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            <button
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 rounded-md px-2 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              title="Alle Änderungen dieser Sitzung verwerfen"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Demo zurücksetzen</span>
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-16 pt-4 md:px-8">
          <Outlet />
        </main>
      </div>
      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Demo zurücksetzen?</DialogTitle>
            <DialogDescription>Alle in dieser Sitzung angelegten Patienten, Verordnungen, Termine und Zahlungen werden verworfen.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmReset(false)}>Abbrechen</Button>
            <Button onClick={() => { reset(); setConfirmReset(false); navigate("/"); toast.success("Demo-Daten wurden zurückgesetzt"); }}>Zurücksetzen</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Toaster position="bottom-right" toastOptions={{ style: { fontSize: 15, fontFamily: "inherit", borderRadius: 6 } }} />
    </div>
  );
}
