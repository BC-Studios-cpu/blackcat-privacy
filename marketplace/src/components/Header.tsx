import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { CATEGORIES, SITE_NAME } from "@/lib/config";
import { logout } from "@/app/actions";
import { stripeEnabled } from "@/lib/stripe";
import { BoxIcon, ChatIcon, HeartIcon, SearchIcon } from "./Icons";
import Avatar from "./Avatar";

export default async function Header() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white">
      {!stripeEnabled && (
        <div className="bg-amber-100 py-1 text-center text-xs text-amber-900">
          Demo-Modus: Zahlungen werden nur simuliert. Stripe-Schlüssel in <code>.env</code> eintragen für echte Zahlungen.
        </div>
      )}
      <div className="container-page flex h-16 items-center gap-4">
        <Link href="/" className="shrink-0 text-2xl font-extrabold tracking-tight text-brand-600">
          {SITE_NAME}
        </Link>

        <form action="/" className="hidden flex-1 md:flex">
          <div className="flex w-full items-center rounded-md bg-neutral-100 px-3">
            <SearchIcon className="h-4 w-4 text-neutral-500" />
            <input
              name="q"
              placeholder="Artikel suchen"
              className="w-full bg-transparent px-2 py-2 text-sm outline-none"
            />
          </div>
        </form>

        <nav className="ml-auto flex items-center gap-1">
          {user ? (
            <>
              <Link href="/messages" className="btn-ghost px-2" title="Nachrichten"><ChatIcon /></Link>
              <Link href="/favorites" className="btn-ghost px-2" title="Favoriten"><HeartIcon /></Link>
              <Link href="/orders" className="btn-ghost px-2" title="Bestellungen"><BoxIcon /></Link>
              <details className="relative">
                <summary className="flex cursor-pointer list-none items-center px-1">
                  <Avatar name={user.name} size={32} />
                </summary>
                <div className="absolute right-0 mt-2 w-56 rounded-md border border-neutral-200 bg-white py-1 text-sm shadow-lg">
                  <div className="border-b border-neutral-100 px-4 py-2 font-medium">{user.name}</div>
                  <Link href={`/member/${user.id}`} className="block px-4 py-2 hover:bg-neutral-50">Mein Profil</Link>
                  <Link href="/dashboard" className="block px-4 py-2 hover:bg-neutral-50">Verkäufer-Dashboard</Link>
                  <Link href="/orders" className="block px-4 py-2 hover:bg-neutral-50">Käufe &amp; Verkäufe</Link>
                  <Link href="/settings" className="block px-4 py-2 hover:bg-neutral-50">Einstellungen</Link>
                  <Link href="/settings/payouts" className="block px-4 py-2 hover:bg-neutral-50">Auszahlungen</Link>
                  {user.isAdmin && <Link href="/admin" className="block px-4 py-2 hover:bg-neutral-50">Admin</Link>}
                  <form action={logout}>
                    <button className="block w-full px-4 py-2 text-left text-brand-600 hover:bg-neutral-50">Abmelden</button>
                  </form>
                </div>
              </details>
            </>
          ) : (
            <Link href="/login" className="btn-outline px-3"><span className="hidden sm:inline">Registrieren | </span>Einloggen</Link>
          )}
          <Link href="/sell" className="btn-primary ml-2">Verkaufen</Link>
        </nav>
      </div>

      <form action="/" className="container-page pb-3 md:hidden">
        <div className="flex items-center rounded-md bg-neutral-100 px-3">
          <SearchIcon className="h-4 w-4 text-neutral-500" />
          <input name="q" placeholder="Artikel suchen" className="w-full bg-transparent px-2 py-2 text-sm outline-none" />
        </div>
      </form>

      <div className="container-page flex gap-5 overflow-x-auto pb-2 text-sm text-neutral-600">
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={`/?cat=${c.slug}`} className="whitespace-nowrap py-1 hover:text-brand-600">
            {c.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
