---
brand: TOPStyle – Friseursalon, Am Burgweiher 14, 53123 Bonn-Duisdorf
status: private Verkaufsdemo von SVBC Media (noindex)
colors:
  ground: "#F3EEE4"      # Elfenbein, Grundfläche
  tone: "#E8E0D1"        # Tonstufe, trennt Flächen ohne Linien
  ink: "#141110"         # Schrift, Tiefschwarz mit Wärme
  ink-soft: "#4A433E"    # Nebenfarbe (Fließtext klein, 8.9:1 auf ground)
  accent: "#6E1424"      # Bordeaux, Akzent + einziges Farbfeld (Terminbereich)
  field-ink: "#F3EEE4"   # Text auf Bordeaux (9.6:1)
  night: "#141110"       # schwarze Bänder (Hero, Galerie, Kontakt)
  night-ink: "#F3EEE4"   # Text auf Schwarz (16:1)
  night-soft: "#B9AFA3"  # Nebenfarbe auf Schwarz (8.3:1)
  dark-theme: identisch – die Marke ist bereits Schwarz/Elfenbein; der Nachtmodus ändert nichts.
typography:
  display: "Bodoni Moda" (Google Fonts, opsz 6–96, 400/500/700, kursiv) – Logo, Überschriften
  text: "Manrope" (400/500/700) – Fließtext, Bedienelemente
  sizes: [15px Notiz, 17px Text, clamp(22–30px) Lead, clamp(40–88px) H2, clamp(56–168px) Hero]
  min: 15px; Umlaute ä ö ü ß geprüft
spacing:
  gutter: clamp(18px, 4vw, 32px)
  section: clamp(96px, 16vw, 200px)
rounded: 0 – durchgehend eckig
motion:
  ui: 180–240 ms, nur transform/opacity, cubic-bezier(.2,.7,.1,1), kein Bounce
  scroll: maskierte Zeilen-Reveals, Hero-Bild skaliert beim Scrollen, Parallax in Galerie und Editorial (GSAP 3 + ScrollTrigger, Lenis nur auf Desktop mit Maus)
  reduced-motion: alle Reveals sofort sichtbar, kein Parallax, kein Smooth-Scroll
---

# DESIGN.md – TOPStyle Bonn-Duisdorf

## Recherche (Stand 12.12.2026)

| Punkt | Ergebnis | Quelle | Status |
|---|---|---|---|
| Name | „Marina Riske Friseurin Top Style“ / „Friseur Top Style“ | seniorenportal.de, branchenbuch.meinestadt.de, oeffnungszeitenbuch.de | bestätigt (Verzeichnisse) |
| Inhaberin | Marina Riske | dieselben Verzeichnisse | bestätigt (Verzeichnisse), mit Kundin bestätigen |
| Adresse | Am Burgweiher 14, 53123 Bonn (Duisdorf / Hardtberg) | Verzeichnisse | bestätigt |
| Telefon | 0228 621558 | mehrere Verzeichnisse | bestätigt |
| Öffnungszeiten | Di–Do 9:00–18:30, Fr 10:00–22:00, Sa 9:00–15:00, So/Mo geschlossen | nur oeffnungszeitenbuch.de | **unsicher** – Freitag bis 22 Uhr wirkt unplausibel |
| Domain topstyle-bonn.de | DNS löst nicht auf (12.12.2026) | eigener Test | **nicht erreichbar** |
| Leistungen / Preise | keine Quelle gefunden | – | **Demo-Annahme**, mit Kundin bestätigen |
| Bewertungen | keine gefunden; keine erfunden | – | – |
| Namensvetter | „TOP STYLE Friseursalon“ Pulheim (Gelbe Seiten) ist ein anderer Betrieb | gelbeseiten.de | ausgeschlossen |

## Inventar – was nur dieser Salon hat
1. Hausnummer 14 am Burgweiher – kurze, grafische Adresse.
2. Duisdorf: Bonner Stadtteil, kein Innenstadtsalon, Nachbarschaft.
3. Inhaberinnengeführt: ein Name hinter dem Salon (Marina Riske).
4. Festnetznummer 0228 621558 – Termine laufen klassisch über das Telefon.
5. Lange Freitage (laut Verzeichnis) – Termine nach Feierabend.
6. Samstag bis 15 Uhr, Montag geschlossen.
7. Schreibweise „TOPStyle“: Versal-Block plus Wort – wird zum Logo.
8. Keine aktive Website – die Demo ist der erste eigene Auftritt.

## Idee
**Auf dieser Seite wird die Adresse „Am Burgweiher 14“ zur Ausgabe eines Modemagazins: Duisdorf bekommt eine Titelstrecke, und die Öffnungszeiten werden zum Heftkalender, der ehrlich sagt, ob heute noch ein Termin möglich ist.**
Konkurrenztest: Kein anderer Salon hat diese Adresse, diese Zeiten, diese Inhaberin – der Satz passt nur hier.

Interaktives Element: **Terminplaner** – die nächsten 14 Tage als Leiste; geschlossene Tage sind nicht wählbar, offene zeigen die echten (Verzeichnis-)Zeiten. Kein Versprechen freier Slots: „Wunschtermin – Bestätigung per Telefon“.

## Farbe
Elfenbein als Papier, Schwarz als Druckfarbe, Bordeaux als Lippenstift: genau ein Bordeaux-Feld (Terminanfrage). Sonst nur Akzent für aktive Zustände. Flächen werden durch Tonstufen getrennt (ground/tone/night), nie durch Linien.

## Schrift
Bodoni Moda – hoher Kontrast, Fashion-Didone, trägt Größe. Manrope – ruhige Grotesk für Text und Formular. Keine Versalien-Mikrolabels, kein Monospace, nie ein einzelnes Wort kursiv/farbig in Überschriften (Kursiv nur im Logo).

## Logo
Typografisch: „TOP“ in Bodoni Moda 700, eng, darunter versetzt „Style“ in Bodoni Moda Kursiv 400, das den Fuß des P überlappt. Zusatz „Am Burgweiher 14“ nur im Footer.

## Raster
12 Spalten ab 900 px, asymmetrisch: Text auf Spalten 1–5 oder 7–12, Bilder brechen ins Randfeld. Mobil eine Spalte, Bilder randlos. Nachbarabschnitte haben nie dasselbe Layout.

## Komponenten
- Kopfzeile: Logo links, Telefon und „Termin“ rechts, Menü als Vollbild-Overlay (Schwarz).
- Hero: Vollbild-Foto, maskierte Headline, ein Hauptbutton.
- Leistungsliste: Zeilen mit großer Bodoni-Schrift; Antippen öffnet Details + Bild (Akkordeon, aria-expanded), Desktop: Bild folgt der Maus.
- Galerie: nativer horizontaler Scroller mit Snap, Zurück/Weiter-Buttons, Pfeiltasten.
- Editorial: großes Bild mit Scroll-Zoom, Text versetzt.
- Formular: echte Labels, 17 px Felder, Pflichtfelder markiert, Fehler mit Fokus, Honeypot + Zeitprüfung, keine Übermittlung.
- Status „Heute geöffnet bis …“ aus den Zeiten berechnet.

## Verbotsliste
Label-Zeilen über Überschriften, Pillen, 01/02/03, Kartenraster, Icon-Kacheln, Haarlinien als Deko, Verläufe, Glas, Schatten, Radius, Monospace, Versal-Mikrolabels, Emoji, erfundene Bewertungen/Zahlen, Fotos fremder Personen als Team.

## Bilder
Unsplash-Lizenz (frei nutzbar). Alle Personen sind Models/Symbolbilder, im Footer so benannt. Für den Livegang durch eigene Salonfotos ersetzen.

## Prüfung
Playwright 390/768/1440 px: kein seitliches Scrollen, Überschriften ≤ 2 Zeilen (Hero ausgenommen bewusst 2), kein Text < 15 px, Kontrast ≥ 4.5:1, keine verbotenen Stile, Schriften geladen, keine JS-Fehler, Formular (leer/extrem/gültig).

## Mit Kundin bestätigen
- Schreibweise und Logo „TOPStyle“
- Öffnungszeiten (bes. Freitag)
- Leistungsliste und Preise
- Ob Coloration/Strähnen/Hochsteckfrisuren angeboten werden
- Seit wann der Salon besteht, Teamgröße
- Eigene Fotos, Impressum, E-Mail-Adresse
- Domain topstyle-bonn.de (derzeit ohne DNS)
