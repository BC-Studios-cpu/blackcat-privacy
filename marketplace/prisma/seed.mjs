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

const ITEMS = [
  ["Vintage Jeansjacke", "Levi's", "M", "Sehr gut", "damen", 2500, "🧥", "Blau"],
  ["Sommerkleid geblümt", "Zara", "S", "Neu mit Etikett", "damen", 1800, "👗", "Rot"],
  ["Sneaker weiß", "Nike", "Andere", "Gut", "herren", 4500, "👟", "Weiß"],
  ["Wollmantel camel", "Mango", "L", "Sehr gut", "damen", 5500, "🧥", "Beige"],
  ["Hemd Oxford", "Ralph Lauren", "L", "Sehr gut", "herren", 2200, "👔", "Hellblau"],
  ["Kinder Regenjacke", "Name it", "Andere", "Gut", "kinder", 900, "🧒", "Gelb"],
  ["Lederhandtasche", "Liebeskind", "Einheitsgröße", "Sehr gut", "damen", 6000, "👜", "Schwarz"],
  ["Kopfhörer Bluetooth", "Sony", null, "Gut", "elektronik", 3500, "🎧", "Schwarz"],
  ["Roman-Paket (5 Bücher)", null, null, "Gut", "unterhaltung", 1000, "📚", null],
  ["Fußballschuhe", "Adidas", "Andere", "Zufriedenstellend", "sport", 1500, "⚽", "Schwarz"],
  ["Hoodie oversized", "Carhartt", "XL", "Sehr gut", "herren", 3000, "🧢", "Grau"],
  ["Plüschbär", "Steiff", null, "Neu ohne Etikett", "kinder", 2000, "🧸", "Braun"],
  ["Stehlampe", "IKEA", null, "Gut", "home", 1200, "🛋️", "Weiß"],
  ["Sonnenbrille", "Ray-Ban", "Einheitsgröße", "Sehr gut", "herren", 4000, "🕶️", "Schwarz"],
  ["Stiefeletten", "Tamaris", "Andere", "Gut", "damen", 2800, "👢", "Braun"],
];

async function main() {
  await mkdir(UPLOAD_DIR, { recursive: true });
  const passwordHash = await bcrypt.hash("demo1234", 12);

  const users = [];
  for (const [name, email, city, isAdmin] of [
    ["Lena", "lena@demo.de", "Berlin", false],
    ["Max", "max@demo.de", "Hamburg", false],
    ["Sophie", "sophie@demo.de", "München", false],
    ["Admin", "admin@demo.de", "Köln", true],
  ]) {
    users.push(
      await db.user.upsert({ where: { email }, update: {}, create: { name, email, city, isAdmin, passwordHash } }),
    );
  }

  if ((await db.listing.count()) > 0) {
    console.log("Listings existieren bereits – überspringe.");
    return;
  }
  for (const [i, [title, brand, size, condition, category, price, emoji, color]] of ITEMS.entries()) {
    const url = await placeholder(`seed-${i}`, emoji, i);
    await db.listing.create({
      data: {
        title, brand, size, condition, category, price, color,
        description: `${title} in gutem Zustand. Aus tierfreiem Nichtraucherhaushalt. Bei Fragen gerne schreiben!`,
        sellerId: users[i % 3].id,
        createdAt: new Date(Date.now() - i * 3_600_000),
        images: { create: [{ url, position: 0 }] },
      },
    });
  }
  console.log("Demo-Daten angelegt. Logins: lena@demo.de / max@demo.de / sophie@demo.de / admin@demo.de – Passwort: demo1234");
}

main().finally(() => db.$disconnect());
