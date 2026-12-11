---
name: Duisdorfer Barbershop – Demo
client: Duisdorfer Barbershop, Lessenicher Str. 7, 53123 Bonn
by: SVBC Media (private Verkaufsdemo, noindex)
colors:
  light: { ground: "#F1EFEA", tone: "#E2DED6", ink: "#0D0D0D", muted: "#4A4743", accent: "#C8201A", field: "#0D0D0D" }
  dark:  { ground: "#0D0D0D", tone: "#1A1918", ink: "#F1EFEA", muted: "#B5B0A8", accent: "#FF3B2F", field: "#C8201A" }
typography:
  display: "Anton 400"   # kondensierte Plakatschrift, Latin-Ext (ş ğ ı ö ü ß)
  text: "Archivo 400/600"
  sizes: { mega: "clamp(72px, 19vw, 300px)", h2: "clamp(48px, 9vw, 128px)", h3: "clamp(28px, 4vw, 44px)", body: "17px", small: "15px" }
spacing: { gutter: "clamp(16px, 4vw, 32px)", section: "clamp(96px, 16vw, 200px)" }
rounded: 0   # alles eckig
motion: { ui: "200ms cubic-bezier(.2,.7,.2,1)", reveal: "900ms expo.out", only: [transform, opacity, clip-path], reduced: "alles aus, Inhalte sofort sichtbar" }
---

# Idee

Inventar, das nur diesem Laden gehört:
1. Name trägt den Stadtteil: **Duisdorf** (Bonn-Hardtberg), nicht „Bonn" allgemein.
2. Adresse **Lessenicher Straße 7** – kurze Hausnummer, starke Zahl.
3. Öffnungszeiten **Mo–Fr 9–20 Uhr, Sa 9–18 Uhr** – bis 20 Uhr heißt: nach Feierabend noch möglich.
4. Sonntag geschlossen.
5. Telefon **0228 62021313**.
6. Instagram **@duisdorfer_barbershop**.
7. Leistungen laut Verzeichnis: Herrenhaarschnitt, Bart, Kopfrasur, Heißtuch-Rasur.
8. Fresha-Eintrag vorhanden (Buchbarkeit nicht verifiziert).

Ideensatz: *Auf dieser Seite werden die Straße und die Uhrzeit zur Typografie – „bis 20 Uhr" ist das stärkste Verkaufsargument, also läuft die echte Uhrzeit des Ladens live mit.*

Konkurrenztest: Ein anderer Barber in Duisdorf hat andere Zeiten und eine andere Adresse – der Satz passt nicht auf ihn.

Interaktives Element: **Live-Status** („Offen – noch 3 Std 12 Min" / „Öffnet Montag 9 Uhr") aus den verifizierten Zeiten, Europe/Berlin. Dazu ein Termin-Anfrage-Ablauf, der nur Slots innerhalb der Öffnungszeiten anbietet und ausdrücklich nichts sendet.

# Farbe

Schwarz und gebrochenes Weiß tragen; Rot nur als ein Signal: Laufband, Status-Punkt, Hauptbutton. Ein rotes Farbfeld pro Seite (Laufband). Flächen werden durch Tonstufen getrennt, nicht durch Linien. Kontrast: ink/ground 17:1, accent #C8201A auf #F1EFEA 5,2:1, weiß auf #C8201A 5,6:1; dunkel accent #FF3B2F auf #0D0D0D 5,6:1.

# Schrift

Anton für Plakat-Typo (Streetwear, Flyer, Boxkampf-Plakat), Archivo für Text. Keine Größe unter 15 px. Überschriften werden in Großbuchstaben *geschrieben*, nicht per CSS transformiert.

# Raster

12 Spalten, asymmetrisch: Text meist auf 7–12 oder 1–6, nie mittig gestapelt. Nachbarabschnitte wechseln Layout: Vollbild-Foto → Band → Liste → horizontale Strecke → Split → Tabelle.

# Komponenten

- Kopfzeile: Wortmarke links, Links, ein Button „Termin anfragen".
- Hero: Vollbild-Foto S/W, maskierte Zeilen, Live-Status, Hauptbutton.
- Laufband: rotes Feld, Geschwindigkeit folgt dem Scrollen.
- Leistungen: große Zeilen, Tap/Hover öffnet Beschreibung, Foto folgt dem Cursor (Desktop) bzw. liegt im aufgeklappten Bereich (Mobil).
- Galerie: auf Desktop vertikales Scrollen → horizontale Bewegung (gepinnt), auf Mobil native Scroll-Snap-Strecke mit Pfeiltasten/Buttons.
- Laden: Split mit großem Straßenschild-Satz und Parallax-Foto.
- Kontakt: Öffnungszeiten-Tabelle, heutiger Tag hervorgehoben.
- Termin-Dialog: Leistung → Tag → Uhrzeit → Name/Telefon → Zusammenfassung „Demo – nichts gesendet".

# Verbotsliste

Goldene Scheren, Barber-Pole-Kitsch, Verläufe, Glas, Schatten auf ruhenden Elementen, Rundungen, Kartenraster, Icon-Kacheln, Nummerierung 01/02/03, Mikro-Versalien-Labels, Monospace, erfundene Bewertungen/Preise/Mitarbeiter, Emoji.

# Prüfung

Playwright, 1440/768/390 px, hell + dunkel: kein seitliches Scrollen, Überschriften ≤ 2 Zeilen (Mega-Hero ausgenommen, bewusst gestapelt), keine Schrift < 15 px, Kontrast ≥ 4,5:1, keine Schatten/Verläufe/Radien, Schriften geladen, keine JS-Fehler, Termin-Ablauf leer/extrem/gültig.

# Mit Kunde bestätigen

- **Preise und Dauer** jeder Leistung – nicht öffentlich auffindbar, deshalb „Preis folgt".
- **Buchungssystem**: Fresha-Seite existiert, ob sie buchbar/beansprucht ist, ist nicht verifiziert. Treatwell listet unter derselben Adresse „Barber-Time" – Vorgänger oder Zweitname? Klären.
- Echte Fotos vom Laden und Team (bisher lizenzfreie Unsplash-Symbolbilder, in S/W umgesetzt, als Symbolbilder gekennzeichnet).
- Logo und Hausfarben (abgeleitet, nicht vom Kunden).
- Geschichte des Ladens, Gründungsjahr, Sprachen im Team.
- Impressum / Datenschutz.
