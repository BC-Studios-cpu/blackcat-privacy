# Rotmarkt – Second-Hand-Marktplatz

Eigener C2C-Marktplatz (Kleidung & mehr) mit Käuferschutz, Chat, Bewertungen und
Zahlungsabwicklung über **Stripe Connect** – ausgelegt für Deutschland.

**Stack:** Next.js 15 (App Router, Server Actions) · Prisma · SQLite (lokal) / PostgreSQL (Produktion) · Stripe · Tailwind CSS

## Schnellstart (lokal, Demo-Modus)

```bash
cd marketplace
npm install
cp .env.example .env
npm run setup        # Datenbank anlegen + Demo-Daten
npm run dev          # http://localhost:3000
```

Demo-Logins (Passwort jeweils `demo1234`): `lena@demo.de`, `max@demo.de`, `sophie@demo.de`, `admin@demo.de` (Admin).

Ohne Stripe-Schlüssel läuft die App im **Demo-Modus**: Käufe werden sofort als bezahlt simuliert, Auszahlungen ebenfalls.

## Funktionen

- Registrierung / Login (eigene Sessions, bcrypt)
- Artikel einstellen mit bis zu 10 Fotos, Kategorie, Marke, Größe, Zustand, Preis
- Startseite mit Suche, Kategorien, Filtern (Zustand, Preis) und Sortierung
- Artikelseite mit Galerie, Favoriten, „Nachricht senden“, „Kaufen“
- Chat zwischen Käufer und Verkäufer
- Checkout mit Lieferadresse → Stripe Checkout
- Bestellablauf: **Bezahlt → Versendet (mit Sendungsnummer) → Erhalt bestätigt → Auszahlung**
- Problem melden (pausiert die Auszahlung), Admin entscheidet: Erstattung oder Auszahlung
- Automatische Bestätigung 14 Tage nach Versand (Cron-Endpunkt)
- Bewertungen & Verkäuferprofile
- Auszahlungsseite mit Stripe-Onboarding (IBAN + Identitätsprüfung macht Stripe)
- Platzhalter für Impressum, AGB, Datenschutz

## Wie das Geld fließt (Stripe Connect, „Separate Charges and Transfers“)

```
Käufer zahlt 26,17 €  ──►  Stripe-Konto der Plattform (Geld wird gehalten)
                             │
     Erhalt bestätigt ───────┤──► 24,49 € (Artikel + Versand) an Verkäufer (Stripe Express Konto → IBAN)
                             └──►  1,68 € Käuferschutzgebühr bleibt bei der Plattform
```

- **Gebühren:** Verkäufer zahlt nichts. Käufer zahlt Käuferschutz = 0,70 € + 5 % (anpassbar in `src/lib/fees.ts`).
- **Warum Stripe Connect?** Wer Geld für Dritte annimmt und weiterleitet, braucht in Deutschland normalerweise
  eine BaFin-Erlaubnis (ZAG). Bei Stripe Connect übernimmt Stripe (lizenziertes E-Geld-Institut in der EU) die
  Verwahrung, die Identitätsprüfung (KYC) der Verkäufer und die Auszahlungen. So machen es viele Marktplätze.
  Lass das Modell trotzdem vor dem Start kurz anwaltlich bestätigen.
- **Zahlungsarten** (Karte, PayPal, Klarna, SEPA-Lastschrift, Apple Pay, Google Pay …) schaltest du im
  Stripe-Dashboard unter *Settings → Payment methods* frei – Stripe Checkout zeigt sie automatisch an.

## Echte Zahlungen aktivieren

1. Stripe-Konto anlegen (Land: Deutschland) und **Connect** aktivieren (*Connect → Get started → Marketplace*).
2. In `.env` eintragen:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   APP_URL=http://localhost:3000
   ```
3. Webhook lokal testen mit der Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   # ausgegebenes whsec_... als STRIPE_WEBHOOK_SECRET in .env eintragen
   ```
   In Produktion im Dashboard einen Webhook auf `https://deine-domain.de/api/stripe/webhook` anlegen mit den Events
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`, `checkout.session.expired`, `account.updated`
   (für `account.updated` „Events on Connected accounts“ aktivieren).
4. Als Verkäufer unter *Auszahlungen* das Stripe-Konto einrichten (Testdaten: https://docs.stripe.com/connect/testing).
5. Testkauf mit Karte `4242 4242 4242 4242`.

## Produktion / Deployment

- **Datenbank:** in `prisma/schema.prisma` `provider = "postgresql"` setzen, `DATABASE_URL` auf Postgres (z. B. Supabase, Neon)
  und `npx prisma db push` ausführen. Für die Suche bei Postgres `mode: "insensitive"` in `src/app/page.tsx` ergänzen.
- **Bilder:** liegen lokal in `uploads/`. Für Hosting auf Vercel o. Ä. durch Objektspeicher ersetzen (`src/lib/uploads.ts`),
  z. B. Supabase Storage oder Cloudflare R2. Auf einem eigenen Server (VPS, Docker) funktioniert der lokale Ordner.
- **Cron:** täglich `GET /api/cron/auto-complete` mit Header `Authorization: Bearer $CRON_SECRET` aufrufen.
- **Admin:** in der Datenbank bei deinem Nutzer `isAdmin = true` setzen → `/admin`.

## Vor dem Livegang (Deutschland) – Checkliste

- [ ] Impressum, AGB, Datenschutzerklärung (anwaltlich) – Seiten unter `src/app/impressum|agb|datenschutz`
- [ ] Gewerbe anmelden, Steuerberater wegen Umsatzsteuer auf die Käuferschutzgebühr
- [ ] **DAC7 / PStTG:** Verkäufer mit ≥ 30 Verkäufen oder ≥ 2.000 € pro Jahr jährlich ans BZSt melden
      (Steuer-ID & Geburtsdatum dieser Verkäufer erheben)
- [ ] **Digital Services Act:** Meldeweg für illegale Inhalte, Kontaktstelle, Begründung bei Sperrungen
- [ ] Kennzeichnung gewerblicher Verkäufer (Verbraucherrecht / Widerrufsrecht)
- [ ] E-Mail-Benachrichtigungen (z. B. über Resend/Postmark) – noch nicht eingebaut
- [ ] Passwort-vergessen-Funktion – noch nicht eingebaut
- [ ] Versandlabels (DHL/Hermes-API oder Sendcloud) – aktuell trägt der Verkäufer die Sendungsnummer selbst ein
