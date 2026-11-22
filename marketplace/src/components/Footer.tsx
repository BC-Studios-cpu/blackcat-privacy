import Link from "next/link";
import { SITE_NAME } from "@/lib/config";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-neutral-200 bg-neutral-50">
      <div className="container-page grid gap-8 py-10 text-sm text-neutral-600 sm:grid-cols-3">
        <div>
          <div className="mb-2 text-lg font-bold text-brand-600">{SITE_NAME}</div>
          <p>Alles, was man anziehen kann. Nur 1 % Gebühr – für immer.</p>
        </div>
        <div className="space-y-1">
          <div className="font-semibold text-neutral-800">Entdecken</div>
          <Link href="/so-funktionierts" className="block hover:text-brand-600">So funktioniert&apos;s</Link>
          <Link href="/kaeuferschutz" className="block hover:text-brand-600">Käuferschutz</Link>
          <Link href="/gebuehren" className="block hover:text-brand-600">1 % Gebühr</Link>
          <Link href="/settings/business" className="block hover:text-brand-600">Für Reseller</Link>
          <Link href="/sell" className="block hover:text-brand-600">Artikel verkaufen</Link>
        </div>
        <div className="space-y-1">
          <div className="font-semibold text-neutral-800">Rechtliches</div>
          <Link href="/impressum" className="block hover:text-brand-600">Impressum</Link>
          <Link href="/agb" className="block hover:text-brand-600">AGB</Link>
          <Link href="/datenschutz" className="block hover:text-brand-600">Datenschutz</Link>
        </div>
      </div>
      <div className="border-t border-neutral-200 py-4 text-center text-xs text-neutral-500">
        © {new Date().getFullYear()} {SITE_NAME}
      </div>
    </footer>
  );
}
