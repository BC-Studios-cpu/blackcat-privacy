import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { PageHeader } from "@/components/common";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import GkvTab from "@/components/abrechnung/GkvTab";
import ZuzahlungTab from "@/components/abrechnung/ZuzahlungTab";
import PrivatTab from "@/components/abrechnung/PrivatTab";
import MahnTab from "@/components/abrechnung/MahnTab";
import { summeRechnung, zuzahlungsZeilen } from "@/components/abrechnung/shared";
import { eur } from "@/lib/format";
import { useStore } from "@/store/AppStore";

const TABS = ["gkv", "zuzahlung", "privat", "mahnwesen"] as const;
type TabId = (typeof TABS)[number];

export default function Abrechnung() {
  const store = useStore();
  const [params, setParams] = useSearchParams();
  const raw = params.get("tab");
  const tab: TabId = TABS.includes(raw as TabId) ? (raw as TabId) : params.get("vo") ? "zuzahlung" : "gkv";

  const setTab = (t: string) => {
    const p = new URLSearchParams(params);
    p.set("tab", t);
    p.delete("vo");
    setParams(p, { replace: true });
  };

  // Demo-Simulation: Zahlungseingang ca. 3 s nach Übermittlung (läuft auch weiter, wenn der Dialog geschlossen wird)
  const uebermitteln = (id: string) => {
    const sa = store.sammelabrechnungen.find((s) => s.id === id);
    store.sammelabrechnungUebermitteln(id);
    toast.success(`Sammelabrechnung ${sa?.nr ?? ""} übermittelt`, { description: "Abrechnungszentrum hat die Daten erhalten (Demo)" });
    window.setTimeout(() => {
      store.sammelabrechnungBezahlt(id);
      toast.success(`Zahlungseingang für ${sa?.nr ?? "Sammelabrechnung"} gebucht`, { description: eur(sa?.summeNetto ?? 0) + " von den Kassen (Demo)" });
    }, 3000);
  };

  const k = useMemo(() => ({
    zuzahlung: zuzahlungsZeilen(store).filter((z) => z.status === "offen").reduce((s, z) => s + z.betrag, 0),
    privat: store.rechnungen.filter((r) => r.status !== "bezahlt").reduce((s, r) => s + summeRechnung(r), 0),
    gkv: store.sammelabrechnungen.filter((s) => s.status === "übermittelt").reduce((a, s) => a + s.summeNetto, 0),
  }), [store.verordnungen, store.patienten, store.zuzahlungen, store.rechnungen, store.sammelabrechnungen]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <PageHeader title="Abrechnung" description="GKV-Sammelabrechnung, Zuzahlungen, Privatrechnungen und Mahnwesen" />
      <dl className="mb-6 flex flex-wrap gap-x-10 gap-y-3 text-[15px]">
        {[
          ["Offene Zuzahlungen", k.zuzahlung],
          ["Offene Privatrechnungen", k.privat],
          ["GKV übermittelt, noch nicht bezahlt", k.gkv],
        ].map(([l, v]) => (
          <div key={l as string} className="flex items-baseline gap-2">
            <dt className="text-muted-foreground">{l}</dt>
            <dd className="text-lg font-semibold tabular-nums">{eur(v as number)}</dd>
          </div>
        ))}
      </dl>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="gkv">GKV-Abrechnung</TabsTrigger>
          <TabsTrigger value="zuzahlung">Zuzahlung</TabsTrigger>
          <TabsTrigger value="privat">Privat/Selbstzahler</TabsTrigger>
          <TabsTrigger value="mahnwesen">Mahnwesen</TabsTrigger>
        </TabsList>
        <TabsContent value="gkv"><GkvTab uebermitteln={uebermitteln} /></TabsContent>
        <TabsContent value="zuzahlung"><ZuzahlungTab /></TabsContent>
        <TabsContent value="privat"><PrivatTab /></TabsContent>
        <TabsContent value="mahnwesen"><MahnTab /></TabsContent>
      </Tabs>
    </div>
  );
}
