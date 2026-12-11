---
name: Keban Imbiss & Bäckerei – Demo-Website
client: Keban Imbiss & Bäckerei, Im Burgacker 16, 53123 Bonn-Duisdorf
status: Private Verkaufsdemo von SVBC Media (noindex, keine echten Bestellungen)
colors:
  light:
    ground: "#F2E8D5"      # Creme, Grund
    tone: "#E6D7BC"        # Tonstufe für Flächenwechsel
    ink: "#1C1410"         # Schrift
    ink-soft: "#4A3A30"    # Nebenschrift (7,9:1 auf ground)
    field: "#7B1A14"       # Dunkelrot, das eine große Farbfeld (Hero, Speisekarte)
    on-field: "#F7EEDD"    # Schrift auf Rot (10,6:1)
    support: "#1E3A2B"     # Tiefgrün, Nebenfarbe (Bäckerei-Band, Footer)
    on-support: "#F2E8D5"  # (11,3:1)
    accent: "#D9A441"      # Sesam-Ocker, nur Fokus, aktive Kategorie, Linie unter Aktivem; nie Fließtext auf Creme
  dark:
    ground: "#15100D"
    tone: "#211915"
    ink: "#F2E8D5"
    ink-soft: "#CDBFA8"
    field: "#6A140F"
    on-field: "#F7EEDD"
    support: "#16291F"
    on-support: "#F2E8D5"
    accent: "#E2B154"
typography:
  family: "Archivo (Google Fonts, variable wdth 62–125, wght 100–900, Latin-Ext für ğ ş ı İ ç ö ü)"
  display: "Archivo, wdth 112–125, wght 850–900, line-height 0.92, letter-spacing -0.01em"
  sizes: [16, 19, 28, "clamp(40px,7vw,104px)", "clamp(64px,15vw,220px)"]   # body, lead, h3, h2, Wortmarke/Hero
  min-size: 15
  body: "Archivo wdth 100, 400, 16–17 px, line-height 1.55"
spacing:
  gutter: "clamp(16px, 4vw, 32px)"
  section: "clamp(80px, 12vw, 168px)"
  inner-max: 24
rounded: "0 überall. Einzige Ausnahme: der Ofenbogen (Rundbogen oben) als Bildmaske für Hero- und Bäckereifoto."
motion:
  ui: "nur transform/opacity, 180–240 ms, ease cubic-bezier(.2,.7,.2,1), kein Bounce"
  cinematic: "Hero-Reveal einmalig ~1100 ms (Bogen-Maske öffnet, Headline-Zeilen steigen). Galerie scrollgebunden (GSAP ScrollTrigger 3.12.5, cdnjs, defer). Parallax max. 8 % Versatz."
  reduced: "prefers-reduced-motion: alle Animationen aus, Galerie als normale Bildfolge, kein Pin."
---

# Keban – DESIGN.md

## Idee

Keban ist zwei Läden unter einer Adresse: Imbiss mit Drehspieß und türkische Bäckerei mit Fladenbrot und Sesamringen. Die Seite spricht deshalb mit zwei Stimmen.

**Ideensatz:** Auf dieser Seite wird das Nebeneinander von Spieß und Ofen im Burgacker 16 zu einem zweistimmigen Layout: Dunkelrot für den Imbiss, Tiefgrün und Creme für die Bäckerei, verbunden durch den Ofenbogen als einzige runde Form.

Konkurrenztest: Ein reiner Dönerladen hat keinen Ofen-Teil, eine reine Bäckerei keinen Spieß. Der Satz passt nur auf Keban.

**Inventar (nur Belegtes):**
1. Name „Keban Imbiss & Bäckerei“ (Facebook, eatbu, Verzeichnisse)
2. Adresse Im Burgacker 16, 53123 Bonn-Duisdorf
3. Döner vom Drehspieß (Facebook, speisekarte.menu)
4. Täglich wechselnde Tagesgerichte (Facebook)
5. Frisches Fladenbrot (Facebook), „hausgemachte Fladen“ (speisekarte.menu)
6. Sesamringe (Facebook)
7. Pizza (speisekarte.menu)
8. Außenplätze (Facebook)
9. Abholung und Lieferung als Optionen genannt (eatbu)
10. Öffnungszeiten täglich 8–23 Uhr (eatbu + brunch-lunch-dinner.de, eine Quelle sagt „bis 18 Uhr“)

**Interaktives Element:** Speisekarte mit Kategorien plus ehrliche „Jetzt geöffnet?“-Anzeige aus den Online-Zeiten, mit Hinweis, dass die Zeiten zu bestätigen sind.

## Farbe

Ein großes Farbfeld pro Seite: Dunkelrot trägt Hero und Speisekarte (der Imbiss). Tiefgrün ist das Band der Bäckerei. Creme ist der Grund. Ocker ist ausschließlich Zustandsfarbe (aktive Kategorie, Fokus). Keine Verläufe, keine Schatten, kein Glas. Flächen werden nur durch Tonstufen getrennt.

## Schrift

Eine Familie: Archivo. Breit und schwer für die Wortmarke und Headlines (wie bemalte Ladenschilder an türkischen Imbissen, aber sauber gesetzt), normal breit für Text. Türkische Sonderzeichen sind im Latin-Ext-Subset enthalten. Keine Versalien-Labels, kein Kursiv-Akzentwort, keine Monospace.

**Wortmarke:** „Keban“ in Archivo wdth 125, wght 900, darunter klein „Imbiss & Bäckerei · Duisdorf“. Mit Kunde abgleichen, falls ein echtes Logo existiert.

## Raster

- Max. Inhaltsbreite 1320 px, Bänder randlos.
- Nachbarabschnitte immer mit anderem Layout: Hero (Bild rechts groß im Bogen, Typo links über den Rand) → Angebot (horizontaler Streifen) → Karte (Tabs + Liste auf Rot) → Galerie (gepinnt, Vollbild) → Bäckerei (grünes Band, Riesentypo + Bogen) → Kontakt (zweispaltig, Zeiten als Liste mit hängenden Tagen).
- Mobil (<720 px): alles einspaltig, Kategorie-Leiste der Karte klebt oben, untere Aktionsleiste mit „Anrufen“ (Hauptaktion) und „Karte“.

## Komponenten

- **Hauptbutton:** Rechteck, on-field/ink-Fläche, 48 px hoch, Text nach Handlung („Anrufen und vorbestellen“).
- **Kategorie-Tabs:** role=tablist, Pfeiltasten, aktive Kategorie mit Ocker-Unterstrich (3 px, ist Zustand, keine Deko).
- **Speisekarten-Zeile:** Name groß links, Beschreibung darunter, rechts „Preis an der Theke“ (keine verlässlichen Preise öffentlich).
- **Horizontaler Streifen:** native overflow-x + scroll-snap, Vor/Zurück-Buttons, Pfeiltasten.
- **Bildunterschrift:** jedes Foto trägt „Symbolbild“.

## Inhalte und Belege

| Aussage | Quelle |
|---|---|
| Döner, Tagesgerichte, Fladenbrot, Sesamringe | Facebook-Seite „Keban Imbiss & Bäckerei Bonn-Duisdorf“ |
| Pizza, Drehspieß, hausgemachte Fladen | speisekarte.menu (Zusammenfassung von Gästebewertungen) |
| Täglich 8–23 Uhr, Abholung/Lieferung | eatbu-Seite des Betriebs, brunch-lunch-dinner.de |
| Außenplätze | Facebook |

**Preise:** Öffentlich nur alte Einzelangaben aus Gästebewertungen (Döner 4 € in einer ca. 2022er Bewertung, großes Fladenbrot 1 € ohne Datum). Nicht übernommen, da nicht aktuell belegt.

## Verbotsliste

Label-Zeilen über Headlines, Pillen-Badges, 01/02/03, gleiche Kartenreihen, Icons in Kacheln, Haarlinien als Deko, Verläufe, Leuchten, Schatten, Glas, Monospace, Versalien-Mikrolabels, Lila, Neon, farbiges/kursives Einzelwort in Headlines, Kennzahl-Schablonen, Emoji, Deko-Formen, alles zentriert, erfundene Bewertungen/Zitate/Zutaten/Herkunft, „authentisch“, „seit Generationen“, „beste in Bonn“.

## Prüfung

Playwright bei 1440 / 768 / 390 px, hell und dunkel: seitliches Scrollen, Headline-Zeilen ≤ 2 (außer Wortmarke), Text ≥ 15 px, Kontrast 4,5:1, verbotene Styles (box-shadow, gradient, border-radius außer Bogen, monospace, uppercase, backdrop-filter), Schrift geladen inkl. „ğşıİ“, keine JS-Fehler, Tabs per Tastatur, reduced motion.

## Mit Kunde bestätigen

1. **Telefonnummer:** drei verschiedene Nummern im Netz (eatbu: 0159 06648779 · Das Örtliche: 0173 3754346 · brunch-lunch-dinner.de: 0176 23252842). Demo nutzt die eatbu-Nummer.
2. **Öffnungszeiten:** 8–23 Uhr täglich vs. „bis 18 Uhr“ (dastelefonbuch). Cylex meldete den Betrieb zeitweise als geschlossen.
3. **Vollständige Speisekarte mit Preisen** (Fotos der Thekentafel genügen).
4. **Lieferung:** Gebiet, Mindestbestellwert, Kanal.
5. **Logo / Schild / echte Farben.**
6. **Eigene Fotos** von Spieß, Ofen, Fladenbrot und Sesamringen ersetzen die Symbolbilder.
