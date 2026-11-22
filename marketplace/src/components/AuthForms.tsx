"use client";
import Link from "next/link";
import { useActionState } from "react";
import { login, register } from "@/app/actions";
import SubmitButton from "./SubmitButton";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div><label className="label">E-Mail</label><input name="email" type="email" required className="input" autoComplete="email" /></div>
      <div><label className="label">Passwort</label><input name="password" type="password" required className="input" autoComplete="current-password" /></div>
      {state?.error && <p className="text-sm text-brand-600">{state.error}</p>}
      <SubmitButton>Einloggen</SubmitButton>
      <p className="text-center text-sm text-neutral-600">
        Noch kein Konto? <Link href={`/register?next=${encodeURIComponent(next)}`} className="text-brand-600 hover:underline">Registrieren</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, action] = useActionState(register, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div><label className="label">Benutzername</label><input name="name" required className="input" /></div>
      <div><label className="label">E-Mail</label><input name="email" type="email" required className="input" autoComplete="email" /></div>
      <div><label className="label">Passwort</label><input name="password" type="password" required minLength={8} className="input" autoComplete="new-password" /></div>
      <div><label className="label">Stadt (optional)</label><input name="city" className="input" /></div>
      <label className="flex items-start gap-2 text-sm text-neutral-600">
        <input type="checkbox" name="terms" className="mt-1 accent-brand-600" />
        <span>Ich akzeptiere die <Link href="/agb" className="text-brand-600 underline">AGB</Link> und habe die <Link href="/datenschutz" className="text-brand-600 underline">Datenschutzerklärung</Link> gelesen. Ich bin mindestens 18 Jahre alt.</span>
      </label>
      {state?.error && <p className="text-sm text-brand-600">{state.error}</p>}
      <SubmitButton>Registrieren</SubmitButton>
      <p className="text-center text-sm text-neutral-600">
        Schon registriert? <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-brand-600 hover:underline">Einloggen</Link>
      </p>
    </form>
  );
}
