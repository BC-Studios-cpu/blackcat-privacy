const TEMPLATE = [
  "titel;beschreibung;preis;kategorie;zustand;marke;groesse;farbe;stueckzahl;artikelnummer;bilder",
  'Nike Air Max 90;"Neu im Karton, nie getragen";119,00;sneaker;Neu mit Etikett;Nike;43-46;Weiß;3;AM90-W-44;airmax1.jpg|airmax2.jpg',
  "Silberkette 925;Echtsilber, 45 cm;24,90;schmuck;Neu ohne Etikett;;Einheitsgröße;Silber;10;KETTE-45;kette.jpg",
  "Tennissocken 5er-Pack;Retro-Streifen, Baumwolle;12,00;socken;Neu mit Etikett;Adidas;39-42;Weiß;25;SOCK-5P;socken.jpg",
].join("\r\n");

export function GET() {
  return new Response("﻿" + TEMPLATE, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="vorlage-massen-upload.csv"',
    },
  });
}
