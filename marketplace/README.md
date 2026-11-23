# want-it – Marktplatz für alles, was man anziehen kann

C2C- und Reseller-Marktplatz für Kleidung, Schuhe, Sneaker, Schmuck, Socken und Accessoires.
**1 % Gebühr – für immer**, fairer Käuferschutz, Werkzeuge für Reseller.

**Stack:** Next.js 15 · PostgreSQL (Supabase) · Prisma · Stripe Connect · Supabase Storage · Tailwind · Hosting auf Vercel

> Name: **want-it** (änderbar über die Umgebungsvariable `NEXT_PUBLIC_SITE_NAME`).

---

## Gebührenmodell

| | |
|---|---|
| Plattform verdient | **immer genau 1 % des Artikelpreises** |
| Zahlungskosten (Karte / PayPal / Klarna) | 1:1 durchgereicht, ohne Aufschlag |
| Wer zahlt? | 1 % + Zahlungskosten werden **50:50** zwischen Käufer und Verkäufer geteilt |

Beispiel 149 € + 4,99 € Versand, Zahlung mit PayPal:
Käufer zahlt 157,48 € → Verkäufer erhält 150,52 € · Zahlungsanbieter ≈ 5,47 € · **Plattform 1,49 €**.

- Sätze der Zahlungsarten: `src/lib/fees.ts` (Schätzwerte – mit deinem Stripe-Dashboard abgleichen).
- Bei der Auszahlung wird mit der **tatsächlichen** Stripe-Gebühr abgerechnet, damit bei dir immer exakt 1 % bleibt.
- Übersicht für Nutzer: Seite `/gebuehren`.

## Zahlungsarten

PayPal, Klarna, Apple Pay, Google Pay und Karte über **Stripe Checkout** + **Stripe Connect** (Separate Charges and Transfers):
Das Geld bleibt bei Stripe, bis der Käufer den Erhalt bestätigt, dann wird an den Verkäufer überwiesen.
Stripe ist ein lizenziertes Institut – du brauchst dafür keine eigene BaFin-Erlaubnis (trotzdem anwaltlich bestätigen lassen).

Im Stripe-Dashboard unter *Settings → Payment methods* aktivieren: **Cards, Apple Pay, Google Pay, Klarna, PayPal**.
PayPal über Stripe muss für Marktplätze freigeschaltet werden (Antrag im Dashboard).

## Funktionen für Reseller (was Vinted nicht bietet)

- **Pro-Konto** (`/settings/business`): gewerblich verkaufen mit Impressum + Widerrufsbelehrung (gesetzlich Pflicht), Pro-Abzeichen, Filter „Nur Pro-Reseller“
- **Lagerbestand**: einen Artikel einstellen und mehrfach verkaufen (atomar, kein Überverkauf)
- **Massen-Upload** per CSV bis 200 Artikel (`/sell/bulk`, Vorlage zum Download)
- **Duplizieren** und **Bearbeiten** von Artikeln, eigene **Artikelnummer (SKU)**
- **Preise in Serie ändern** (Rabatt in % oder fester Preis)
- **Dashboard** (`/dashboard`): Ausgezahlt/ausstehend, Umsatz 30 Tage, Aufrufe, Conversion, Bestseller, Warenwert
- **CSV-Export** aller Verkäufe für Buchhaltung/Steuerberater
- **Schnellere Auszahlung**: ab 10 Verkäufen, Ø 4,5 ★ und ohne offene Probleme nach 7 statt 14 Tagen
- **Urlaubsmodus**
- **DAC7-Hinweis**: fordert Steuer-ID + Geburtsdatum an, sobald 30 Verkäufe / 2.000 € im Jahr erreicht sind

Dazu: Suche & Filter, Favoriten, Chat, Bewertungen, Problem melden, Admin-Bereich (`/admin`) für Streitfälle.

---

## Lokal starten

Voraussetzung: Node.js 20+ und eine PostgreSQL-Datenbank (lokal oder ein kostenloses Supabase-Projekt).

```bash
cd marketplace
npm install
cp .env.example .env      # DATABASE_URL + DIRECT_URL eintragen
npm run setup             # Tabellen anlegen + Demo-Daten
npm run dev               # http://localhost:3000
```

Demo-Logins (Passwort `demo1234`): `lena@demo.de`, `max@demo.de`, `sophie@demo.de`, `reseller@demo.de` (Pro-Reseller), `admin@demo.de` (Admin).
Ohne Stripe-Schlüssel läuft alles im **Demo-Modus** (Zahlungen simuliert).

---

## Online stellen: Vercel + Supabase (Schritt für Schritt)

### 1. Supabase (Datenbank + Bilder) – kostenlos starten
1. Auf [supabase.com](https://supabase.com) Projekt anlegen, Region **Frankfurt (eu-central-1)**.
2. *Project Settings → Database → Connection string*:
   - **Transaction pooler** (Port 6543) → `DATABASE_URL`, hinten `?pgbouncer=true` anhängen
   - **Session pooler** (Port 5432) → `DIRECT_URL`
3. *Storage → New bucket* → Name `listing-images`, **Public** anhaken.
4. *Project Settings → API*: `Project URL`, `anon public` Key und `service_role` Key notieren.
5. Tabellen anlegen (einmalig, vom eigenen Rechner):
   ```bash
   DATABASE_URL="…6543…?pgbouncer=true" DIRECT_URL="…5432…" npx prisma db push
   ```

### 2. Stripe
1. Konto auf [stripe.com](https://stripe.com) (Land Deutschland), **Connect** aktivieren (Typ: Marktplatz).
2. Zahlungsarten aktivieren (siehe oben).
3. *Developers → API keys* → Secret Key.
4. *Developers → Webhooks → Add endpoint*: `https://DEINE-DOMAIN/api/stripe/webhook`
   Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`, `checkout.session.expired`, `account.updated`
   (für `account.updated` „Listen to events on Connected accounts“ aktivieren) → Signing secret notieren.

### 3. Vercel
1. Auf [vercel.com](https://vercel.com) mit GitHub anmelden → *Add New → Project* → dieses Repo wählen.
2. **Root Directory: `marketplace`** (wichtig!).
3. Environment Variables eintragen:

   | Variable | Wert |
   |---|---|
   | `DATABASE_URL` | Supabase Transaction pooler + `?pgbouncer=true` |
   | `DIRECT_URL` | Supabase Session pooler |
   | `APP_URL` | `https://deine-domain.de` |
   | `NEXT_PUBLIC_SITE_NAME` | Name des Marktplatzes |
   | `STRIPE_SECRET_KEY` | `sk_live_…` bzw. `sk_test_…` |
   | `STRIPE_WEBHOOK_SECRET` | `whsec_…` |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public Key |
   | `SUPABASE_SERVICE_ROLE_KEY` | service_role Key (geheim!) |
   | `CRON_SECRET` | beliebige lange Zufallszeichenfolge |

4. *Deploy*. Der tägliche Auto-Abschluss (`vercel.json`) läuft automatisch.
5. Eigene Domain: *Project → Settings → Domains*.
6. Admin werden: in Supabase *Table Editor → User* bei deinem Konto `isAdmin = true`.

Fotos werden im Browser verkleinert und **direkt** zu Supabase hochgeladen (Vercel erlaubt nur ~4,5 MB pro Anfrage).

### Kosten zum Start (ca.)
Vercel Hobby und Supabase Free: 0 €. Für kommerziellen Betrieb verlangt Vercel den **Pro-Tarif** (ca. 20 $/Monat).
Supabase Pro bei Bedarf ca. 25 $/Monat. Domain ca. 10 €/Jahr. Stripe: nur Gebühren pro Zahlung.

---

## Vor dem Livegang – Checkliste

- [ ] Namen markenrechtlich prüfen (DPMA / EUIPO) und Domain sichern
- [ ] Impressum, AGB, Datenschutz (anwaltlich) – `src/app/impressum|agb|datenschutz`
- [ ] Gewerbe anmelden, Steuerberater (Umsatzsteuer auf die 1 %, DAC7-Meldung ans BZSt)
- [ ] Digital Services Act: Meldeweg für illegale Inhalte, Kontaktstelle
- [ ] Gebührensätze in `src/lib/fees.ts` mit Stripe-Dashboard abgleichen
- [ ] Testkäufe im Stripe-Testmodus mit allen Zahlungsarten
- [ ] Noch nicht eingebaut: E-Mail-Benachrichtigungen, „Passwort vergessen“, Versandlabels (DHL/Hermes/Sendcloud), Melde-Button für Artikel
