---
brand: Goldschmiede Toni Kurth
ort: Rochusstraße 226, 53123 Bonn-Duisdorf
inhaber: Toni Kurth
telefon: "0228 62 85 46"   # in allen gefundenen Verzeichnissen identisch
status: Verkaufsdemo SVBC Media, noindex
colors:
  light:
    ground:   "#F3EEE5"   # warmes Elfenbein
    tone:     "#E8E0D1"   # Tonstufe für Flächenwechsel
    ink:      "#15130F"   # Schrift (Kontrast auf ground 16.9:1)
    muted:    "#5B544A"   # Nebenschrift (6.6:1 auf ground)
    accent:   "#9A7A45"   # Champagnergold, nur Text ≥ 20 px / Linien / Fokus (3.6:1 auf ground)
    field:    "#0D0C0A"   # tiefes Schwarz, Farbfeld der Seite
    on-field: "#EDE6DA"   # Text auf Schwarz (15.6:1)
    on-field-muted: "#A59C8E"  # 7.2:1 auf field
    accent-on-field: "#C9AE7C" # Champagner auf Schwarz (9.1:1)
  dark:   # gleiche Idee bei Nacht: Elfenbein-Flächen werden zu warmem Anthrazit
    ground: "#14120F"
    tone:   "#1C1915"
    ink:    "#EDE6DA"
    muted:  "#A59C8E"
    accent: "#C9AE7C"
    field:  "#0A0908"
typography:
  display: "Cormorant Garamond 400/500 (Google Fonts), Fallback Georgia, serif"
  text:    "Manrope 400/500 (Google Fonts), Fallback system-ui, sans-serif"
  sizes:   # fünf Stufen, nichts unter 15 px
    hero:  "clamp(52px, 9.5vw, 152px) / 0.92, Cormorant 400, letter-spacing -0.02em"
    h2:    "clamp(38px, 5.6vw, 84px) / 1.0, Cormorant 400"
    h3:    "clamp(24px, 2.4vw, 34px) / 1.1, Cormorant 500"
    body:  "17px / 1.65 Manrope 400 (mobil 16px)"
    small: "15px / 1.5 Manrope 500, sentence case"
  umlaute: "ä ö ü ß – geprüft in beiden Familien"
spacing:
  gutter: "max(5vw, 20px)"
  section: "clamp(96px, 14vw, 220px)"
  inner-max: "1440px"
rounded: 0          # durchgehend eckig, auch Buttons, Felder, Lightbox
shadows: none
gradients: none     # auch keine Bild-Scrims; Text steht auf ruhigen, dunklen Bildbereichen
motion:
  ease: "cubic-bezier(.2,.7,.1,1) (expo-out-artig), kein Bounce, kein Overshoot"
  micro: "180–240 ms, nur transform/opacity"
  reveal: "900–1400 ms für Hero, Masken und Clip-Path-Reveals"
  libs: "GSAP 3 + ScrollTrigger (cdnjs), Lenis (unpkg) – optional; Seite funktioniert vollständig ohne"
  reduced: "prefers-reduced-motion: keine Parallaxe, kein Pinning, kein Lenis, Inhalte sofort sichtbar"
---

# Kurth – Designsystem der Demo

## Idee

**Auf dieser Seite wird die Werkbank in der Rochusstraße 226 zur Bühne: Licht fällt nur auf das Metall, alles andere bleibt Schwarz oder ruhiges Elfenbein.**

Ein Goldschmied arbeitet mit einer einzigen Lampe über dem Brett. Genau so ist die Seite komponiert: tiefe schwarze Flächen, aus denen Schmuck ins Licht tritt, im Wechsel mit hellen, papierhaften Elfenbeinflächen für das Gespräch (Atelier, Besuch, Anfrage). Der Rhythmus *Licht – Gespräch – Licht – Gespräch* ersetzt Karten und Raster.

Zweites eigenes Motiv: der **Feingehalt**. Jede Goldschmiede stempelt Zahlen wie 750, 585 oder 925 ins Metall. Diese Punzen sind das einzige "Zahlen"-Element der Seite und zugleich das interaktive Element: Ein Legierungs-Wähler erklärt sachlich, was 333, 585, 750, Platin 950 und Silber 925 bedeuten. Die Erklärungen sind allgemeines Fachwissen und behaupten nichts über die Werkstatt.

Konkurrenztest: Ein Juwelier im Einkaufszentrum hat keine eigene Werkbank, die man ausleuchten könnte. Die Idee funktioniert nur, wenn vor Ort selbst gearbeitet wird. *Mit Kunde bestätigen*, welche Arbeiten tatsächlich im Haus entstehen.

## Inventar (nur Kurth)

1. Name des Inhabers als Marke: Kurth – kurz, fünf Buchstaben, trägt ein Wortlogo.
2. Rochusstraße 226 – Hausnummer und Straße als typografisches Element im Kontaktbereich.
3. Bonn-Duisdorf, Stadtbezirk Bonn-Hardtberg – Nahversorgung, kein Innenstadt-Juwelier.
4. Telefon 0228 62 85 46 (in allen Verzeichnissen gleich).
5. Mittagspause und kurzer Mittwoch laut Verzeichnissen – typisch für eine inhabergeführte Werkstatt.
6. In Verzeichnissen als "Goldschmiede" und "Silberschmied" gelistet → Gold und Silber.
7. Keine eigene Website auffindbar → die Demo ist der erste eigene Auftritt.
8. Persönliche Beratung durch den Inhaber, nicht durch Verkaufspersonal.

## Wortlogo

"Kurth" in Cormorant Garamond 500, optisch nachgespannt (letter-spacing 0.01em), das "K" mit verlängertem Abstrich durch einen feinen, 1 px starken Strich in Champagner darunter, der wie eine Punzenlinie unter dem Namen sitzt. Daneben bzw. darunter in Manrope 15 px: "Goldschmiede · Bonn-Duisdorf". Kein Großbuchstaben-Spacing, kein Monogramm-Kreis. Umsetzung als SVG-freies Text-Logo, damit es scharf bleibt.

## Farbe

Elfenbein ist der Grund, Schwarz das eine Farbfeld (Hero, Schmuckwelten, Handwerk, Footer), Champagner nur als Akzent: Fortschrittsbalken, Fokusrahmen, Unterstreichung aktiver Links, Punzenzahlen. Kein Goldverlauf, kein Glanz. Gold zeigt allein die Fotografie.

## Schrift

Cormorant Garamond für Überschriften und Zitat-artige Sätze (große Größen, enge Zeilen). Manrope für alles, was gelesen oder bedient wird. Keine Versalien-Labels, keine Monospace, kein einzelnes kursives oder farbiges Wort in Überschriften. Überschriften höchstens zwei Zeilen; Hero "Schmuck mit Geschichte." darf auf dem Handy dreizeilig umbrechen (gewollter Satz, je Wort eine Maske).

## Raster

12 Spalten, Außenrand `max(5vw,20px)`. Jeder Abschnitt hat eine eigene Komposition:

| Abschnitt | Fläche | Komposition |
|---|---|---|
| Hero | Schwarz | Bild bildschirmfüllend, Ring im rechten Drittel; Headline links unten über ruhiger Schwarzfläche; CTA als Textlink mit Linie; Scroll-Indikator rechts unten |
| Das Atelier | Elfenbein | Großer Satz über 8 Spalten; zwei versetzte Bilder (hoch rechts, quer links tiefer) mit Clip-Path-Reveal; Fließtext in schmaler Spalte zwischen den Bildern |
| Schmuckwelten | Schwarz | Desktop: vertikaler Scroll treibt eine horizontale Bahn (gepinnt). Mobil/ohne JS: native Scroll-Snap-Bahn mit Zurück/Weiter-Buttons. Bildformate wechseln (hoch, quadratisch, quer). Kapitelüberschriften Ringe / Ketten / Ohrschmuck / Besonderes stehen *in* der Bahn. Klick öffnet Detailansicht (Dialog) |
| Besondere Momente | Tonstufe | Linke Hälfte: großes Bild, wechselt je nach gewähltem Anlass (Verlobung, Hochzeit, Erinnerungsstück); rechte Hälfte: drei Anlässe als redaktionelle Liste, kein Kartenraster. CTA öffnet Formular mit vorausgewähltem Anlass |
| Handwerk | Schwarz | Sticky-Bildbühne links, Bilder wechseln per Clip-Path beim Scrollen; rechts vier Textstationen (Metall, Werkzeug, Form, Oberfläche). Danach Feingehalt-Wähler |
| Kontakt & Besuch | Elfenbein | Adresse in Display-Größe, Öffnungszeiten als ruhige Tabelle mit Hinweis, Maps-Link; daneben Beratungsformular in einer Spalte |
| Footer | Schwarz | Wortlogo groß, Impressum/Datenschutz als Platzhalter, Bildnachweis, Demo-Hinweis |

## Komponenten

- **Navigation**: fix, zunächst transparent über dem Hero, danach Elfenbein-Fläche (blend nicht nötig). Mobil: Button "Menü" → Vollbild-Overlay in Schwarz mit großen Serifen-Links. ESC schließt, Fokus wird gefangen.
- **Textlink-CTA**: Text + 1 px Linie darunter, Linie wächst bei Hover (`scaleX`). Kein Pillen-Button.
- **Primärbutton** (nur im Formular): eckig, Schwarz auf Elfenbein, 56 px hoch, Hover: Hintergrund wird Champagner-dunkel, Pfeil verschiebt sich 4 px.
- **Detailansicht**: `<dialog>`, schwarzer Grund, Bild links (max 70vh), rechts Titel, kurze sachliche Beschreibung, Hinweis "Beispielfoto", Button "Zu diesem Stück beraten lassen" (setzt Anlass im Formular). Pfeiltasten blättern, ESC schließt.
- **Formular**: echte Labels über den Feldern, Felder 17 px mit Unterlinie, Anlass als Radiogruppe (eckige Felder), Pflichtfelder mit "(Pflicht)" statt Sternchen, Honeypot + Zeitprüfung, Fehler-Zusammenfassung mit Fokus. Absenden zeigt eine ehrliche Demo-Bestätigung: *nicht versendet*.
- **Bildkennzeichnung**: jedes Foto mit kleiner Bildunterschrift in 15 px "Beispielfoto · Unsplash" bzw. im Footer gesammelter Bildnachweis.

## Bewegung

1. Hero-Reveal beim Start: Schwarz → Bild öffnet sich per `clip-path: inset()` von der Mitte und skaliert von 1.12 auf 1; Headline-Wörter steigen aus Masken; Navigation und CTA blenden danach ein. Insgesamt < 1,8 s, Inhalte bleiben bei fehlendem JS sichtbar.
2. Scroll-Fortschritt: 2 px Champagner-Linie am oberen Rand (`scaleX`).
3. Maskierte Text-Reveals für jede H2 (Zeilen steigen aus `overflow:hidden`).
4. Bild-Reveals über `clip-path: inset(100% 0 0 0)` → `inset(0)`, kombiniert mit leichtem Zoom (1.15 → 1).
5. Parallaxe: Atelier-Bilder bewegen sich gegeneinander (±8 %).
6. Horizontale Galerie (gepinnt, Desktop ≥ 900 px, nur mit GSAP).
7. Handwerk: Bilder wechseln per Clip-Path, sobald die zugehörige Textstation die Mitte erreicht.
8. Mikrointeraktionen: Linien-Hover, Pfeilversatz, Bild-Hover in der Galerie (Zoom 1.04, 600 ms).
- Hover-Effekte nur unter `@media (hover:hover)`. `touch-action: manipulation`. Lenis nur bei Maus-/Trackpad-Geräten.
- `prefers-reduced-motion: reduce` → alle Reveals sofort sichtbar, kein Pin, kein Lenis, native Galerie.

## Texte (Argument der Seite)

- Hero: *Schmuck mit Geschichte.* – Subline: Bezug Goldschmiedekunst in Bonn, kein Superlativ.
- Atelier: Ein Schmuckstück beginnt mit einem Gespräch. Aussage: persönliche Beratung durch den Goldschmied selbst.
- Schmuckwelten: Formen, die man anfassen möchte – ohne Preise, ohne Produktnummern.
- Momente: Für die Tage, die bleiben – Verlobung, Hochzeit, Erinnerung.
- Handwerk: Was zwischen Idee und Ring passiert – allgemeingültig, keine erfundenen Verfahren als Hausleistung.
- Besuch: Adresse, Telefon, Zeiten, Anfrage.

## Verbotsliste

Label-Zeilen/Eyebrows über Überschriften · Pillen-Badges · 01/02/03 · Kartenraster · Icons in Kacheln · Glas-Effekte · Goldverläufe, Glanz, Glow · Schatten auf ruhenden Elementen · abgerundete Ecken · Emojis · Versalien-Mikrolabels · Monospace · farbiges/kursives Einzelwort · erfundene Bewertungen, Jahreszahlen, Auszeichnungen, Preise, Zertifikate · "Jetzt starten" · Floskeln (nahtlos, weltklasse, Premium-Erlebnis).

## Prüfung

Playwright (eigenes Skript) bei 390, 768, 1440 px, hell und dunkel: horizontaler Überlauf, Zeilen je Überschrift, Text < 15 px, Kontrast, verbotene Styles (box-shadow, gradient, radius, uppercase, monospace, backdrop-filter), geladene Schriften, JS-Fehler, Formularablauf (leer, extrem, gültig), Galerie-Dialog, Menü. Danach Screenshots ansehen.

## Mit Kunde bestätigen

- **Öffnungszeiten**: Verzeichnisse nennen sinngemäß Mo–Fr 9:00–13:00 und 14:30–18:30, Mi nachmittags geschlossen, Sa 9:00–13:00. Die Einträge widersprechen sich teilweise und sind teils älter als zwei Jahre.
- Leistungsumfang (Anfertigung, Umarbeitung, Reparatur, Trauringe, Gravur) – auf der Seite nur als *Anlass einer Anfrage*, nicht als zugesagte Leistung formuliert.
- E-Mail-Adresse und Empfänger für das Formular (bis dahin kein Versand).
- Echte Fotos aus der Werkstatt und eigener Arbeiten ersetzen sämtliche Beispielfotos.
- Impressum und Datenschutzerklärung.
- Ob ein Logo existiert; das Wortlogo ist ein Vorschlag.
