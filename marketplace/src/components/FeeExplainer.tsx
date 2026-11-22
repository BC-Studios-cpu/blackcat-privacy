import Link from "next/link";
import { ShieldIcon } from "./Icons";

export default function FeeExplainer() {
  return (
    <div className="card flex gap-3 p-4 text-xs text-neutral-600">
      <ShieldIcon className="h-5 w-5 shrink-0 text-brand-600" />
      <p>
        <span className="font-medium text-neutral-900">Faire Gebühr:</span> Wir verdienen immer nur 1 % – für immer.
        Dazu kommen nur die echten Kosten deiner Zahlungsart. Käufer und Verkäufer teilen sich alles 50:50.{" "}
        <Link href="/gebuehren" className="text-brand-600 underline">So rechnen wir</Link>
      </p>
    </div>
  );
}
