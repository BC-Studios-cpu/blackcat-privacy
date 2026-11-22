// Füllt die Datenbank mit Demo-Daten.  Aufruf:  npm run db:seed
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const db = new PrismaClient();
const UPLOAD_DIR = path.join(process.cwd(), "uploads");

const BG = ["#f3e6e0", "#e4ecf3", "#efe9dc", "#e6efe4", "#f1e4ee", "#ececec", "#f6eddc", "#dfe8e6"];

async function placeholder(name, emoji, i) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
<rect width="800" height="1000" fill="${BG[i % BG.length]}"/>
<text x="400" y="540" font-size="300" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
</svg>`;
  await writeFile(path.join(UPLOAD_DIR, `${name}.svg`), svg);
  return `/api/uploads/${name}.svg`;
}

// [titel, marke, größe, zustand, kategorie, preis (Cent), emoji, farbe, stückzahl, verkäufer-index]
const ITEMS = [
  ["Vintage Jeansjacke", "Levi's", "M", "Sehr gut", "vintage", 2500, "🧥", "Blau", 1, 0],
  ["Sommerkleid geblümt", "Zara", "S", "Neu mit Etikett", "damen", 1800, "👗", "Rot", 1, 0],
  ["Nike Air Max 90", "Nike", "43-46", "Neu mit Etikett", "sneaker", 11900, "👟", "Weiß", 6, 3],
  ["Wollmantel camel", "Mango", "L", "Sehr gut", "damen", 5500, "🧥", "Beige", 1, 2],
  ["Hemd Oxford", "Ralph Lauren", "L", "Sehr gut", "herren", 2200, "👔", "Hellblau", 1, 1],
  ["Kinder Regenjacke", "Name it", "Andere", "Gut", "kinder", 900, "🧒", "Gelb", 1, 2],
  ["Lederhandtasche", "Liebeskind", "Einheitsgröße", "Sehr gut", "taschen", 6000, "👜", "Schwarz", 1, 0],
  ["Silberkette 925", null, "Einheitsgröße", "Neu ohne Etikett", "schmuck", 2490, "💍", "Silber", 12, 3],
  ["Tennissocken 5er-Pack", "Adidas", "39-42", "Neu mit Etikett", "socken", 1200, "🧦", "Weiß", 25, 3],
  ["Fußballtrikot Retro", "Adidas", "M", "Gut", "sport", 3500, "⚽", "Rot", 1, 1],
  ["Hoodie oversized", "Carhartt", "XL", "Sehr gut", "herren", 3000, "🧥", "Grau", 1, 1],
  ["Basecap", "New Era", "Einheitsgröße", "Neu mit Etikett", "accessoires", 1990, "🧢", "Schwarz", 8, 3],
  ["Sonnenbrille", "Ray-Ban", "Einheitsgröße", "Sehr gut", "accessoires", 4000, "🕶️", "Schwarz", 1, 2],
  ["Stiefeletten", "Tamaris", "38", "Gut", "schuhe", 2800, "👢", "Braun", 1, 0],
  ["Armbanduhr", "Casio", "Einheitsgröße", "Neu mit Etikett", "schmuck", 3990, "⌚", "Gold", 4, 3],
];

async function main() {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const passwordHash = await bcrypt.hash("demo1234", 12);

  const users = [];
  for (const [name, email, city, isAdmin, business] of [
    ["Lena", "lena@demo.de", "Berlin", false, null],
    ["Max", "max@demo.de", "Hamburg", false, null],
    ["Sophie", "sophie@demo.de", "München", false, null],
    ["KicksDepot", "reseller@demo.de", "Frankfurt", false, {
      isBusiness: true,
      companyName: "KicksDepot – Inh. Demo Händler",
      legalAddress: "Beispielstraße 12\n60311 Frankfurt am Main\nE-Mail: kontakt@kicksdepot.example",
      withdrawalPolicy: "Widerrufsbelehrung (Demo)\n\nSie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. …",
    }],
    ["Admin", "admin@demo.de", "Köln", true, null],
  ]) {
    users.push(
      await db.user.upsert({ where: { email }, update: {}, create: { name, email, city, isAdmin, passwordHash, ...(business ?? {}) } }),
    );
  }

  if ((await db.listing.count()) > 0) {
    console.log("Listings existieren bereits – überspringe.");
    return;
  }
  for (const [i, [title, brand, size, condition, category, price, emoji, color, quantity, sellerIdx]] of ITEMS.entries()) {
    const url = await placeholder(`seed-${i}`, emoji, i);
    await db.listing.create({
      data: {
        title, brand, size, condition, category, price, color, quantity,
        sku: sellerIdx === 3 ? `KD-${1000 + i}` : null,
        viewCount: Math.floor(Math.random() * 200),
        description: `${title} in gutem Zustand. Aus tierfreiem Nichtraucherhaushalt. Bei Fragen gerne schreiben!`,
        sellerId: users[sellerIdx].id,
        createdAt: new Date(Date.now() - i * 3_600_000),
        images: { create: [{ url, position: 0 }] },
      },
    });
  }
  console.log("Demo-Daten angelegt. Logins: lena@demo.de / max@demo.de / sophie@demo.de / reseller@demo.de (Pro) / admin@demo.de – Passwort: demo1234");
}

main().finally(() => db.$disconnect());
