"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  createSession,
  destroySession,
  getCurrentUser,
  hashPassword,
  requireUser,
  verifyPassword,
} from "@/lib/auth";
import { isOwnImageUrl } from "@/lib/uploads";
import { parsePriceToCents } from "@/lib/format";
import { CATEGORIES, CONDITIONS } from "@/lib/config";
import { calcOrder, isPaymentMethod, PAYMENT_METHODS } from "@/lib/fees";
import { appUrl, stripe, stripeEnabled } from "@/lib/stripe";
import { cancelPendingOrder, completeOrder, markOrderPaid, reserveUnit } from "@/lib/orders";

export type FormState = { error?: string; ok?: string } | undefined;

function safeNext(next: FormDataEntryValue | null) {
  const s = typeof next === "string" ? next : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/";
}

/* ---------------------------------------------------------------- Auth */

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name ist zu kurz.").max(40),
  email: z.string().trim().toLowerCase().email("Ungültige E-Mail-Adresse."),
  password: z.string().min(8, "Passwort braucht mindestens 8 Zeichen."),
  city: z.string().trim().max(60).optional(),
});

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    name: fd.get("name"),
    email: fd.get("email"),
    password: fd.get("password"),
    city: fd.get("city") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (fd.get("terms") !== "on") return { error: "Bitte AGB und Datenschutz akzeptieren." };

  const exists = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return { error: "Diese E-Mail ist bereits registriert." };

  const user = await db.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      city: parsed.data.city,
      passwordHash: await hashPassword(parsed.data.password),
    },
  });
  await createSession(user.id);
  redirect(safeNext(fd.get("next")));
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "E-Mail oder Passwort ist falsch." };
  }
  await createSession(user.id);
  redirect(safeNext(fd.get("next")));
}

export async function logout() {
  await destroySession();
  redirect("/");
}

/* ------------------------------------------------------------ Listings */

const listingSchema = z.object({
  title: z.string().trim().min(3, "Titel ist zu kurz.").max(80, "Titel ist zu lang (max. 80 Zeichen)."),
  description: z.string().trim().min(10, "Beschreibung braucht mindestens 10 Zeichen.").max(2000),
  category: z.enum(CATEGORIES.map((c) => c.slug) as [string, ...string[]], { message: "Ungültige Kategorie." }),
  condition: z.enum(CONDITIONS as unknown as [string, ...string[]], { message: "Ungültiger Zustand." }),
  brand: z.string().trim().max(40).optional(),
  size: z.string().trim().max(20).optional(),
  color: z.string().trim().max(20).optional(),
  sku: z.string().trim().max(40).optional(),
  quantity: z.coerce.number().int("Stückzahl muss eine ganze Zahl sein.").min(1, "Mindestens 1 Stück.").max(999, "Maximal 999 Stück."),
});

function readListingFields(get: (k: string) => FormDataEntryValue | null | undefined) {
  const opt = (k: string) => {
    const v = get(k);
    return typeof v === "string" && v.trim() ? v : undefined;
  };
  return {
    title: get("title"),
    description: get("description"),
    category: get("category"),
    condition: get("condition"),
    brand: opt("brand"),
    size: opt("size"),
    color: opt("color"),
    sku: opt("sku"),
    quantity: opt("quantity") ?? "1",
  };
}

/** Bild-URLs aus dem Formular (vom Browser bereits hochgeladen) prüfen. */
function readImageUrls(fd: FormData): string[] | string {
  const urls = fd.getAll("imageUrl").map(String).filter(Boolean);
  if (urls.length > 20) return "Maximal 20 Fotos.";
  if (urls.some((u) => !isOwnImageUrl(u))) return "Ungültige Bild-URL.";
  return urls;
}

function parsePrice(v: unknown): number | string {
  const price = parsePriceToCents(String(v ?? ""));
  if (!price || price < 100) return "Preis muss mindestens 1,00 € sein.";
  if (price > 1_000_000) return "Preis ist zu hoch (max. 10.000 €).";
  return price;
}

export async function createListing(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/sell");
  const parsed = listingSchema.safeParse(readListingFields((k) => fd.get(k)));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const price = parsePrice(fd.get("price"));
  if (typeof price === "string") return { error: price };

  const urls = readImageUrls(fd);
  if (typeof urls === "string") return { error: urls };
  if (urls.length === 0) return { error: "Bitte mindestens ein Foto hochladen." };

  const listing = await db.listing.create({
    data: {
      ...parsed.data,
      price,
      sellerId: user.id,
      images: { create: urls.map((url, position) => ({ url, position })) },
    },
  });
  revalidatePath("/");
  redirect(`/items/${listing.id}`);
}

export async function updateListing(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const id = String(fd.get("id"));
  const listing = await db.listing.findUnique({ where: { id } });
  if (!listing || listing.sellerId !== user.id || listing.status === "DELETED") return { error: "Artikel nicht gefunden." };
  const parsed = listingSchema.safeParse(readListingFields((k) => fd.get(k)));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const price = parsePrice(fd.get("price"));
  if (typeof price === "string") return { error: price };

  // Neue Fotos anhängen, markierte Fotos entfernen
  const removeIds = fd.getAll("removeImage").map(String);
  const urls = readImageUrls(fd);
  if (typeof urls === "string") return { error: urls };
  const remaining = await db.listingImage.count({ where: { listingId: id, id: { notIn: removeIds } } });
  if (remaining + urls.length === 0) return { error: "Mindestens ein Foto muss bleiben." };
  if (remaining + urls.length > 20) return { error: "Maximal 20 Fotos pro Artikel." };

  // Bei SOLD/RESERVED mit neuem Bestand wieder aktivieren
  const status =
    listing.status === "SOLD" || (listing.status === "RESERVED" && parsed.data.quantity > 0) ? "ACTIVE" : listing.status;
  await db.$transaction([
    db.listingImage.deleteMany({ where: { listingId: id, id: { in: removeIds } } }),
    db.listing.update({
      where: { id },
      data: {
        ...parsed.data,
        brand: parsed.data.brand ?? null,
        size: parsed.data.size ?? null,
        color: parsed.data.color ?? null,
        sku: parsed.data.sku ?? null,
        price,
        status,
        images: { create: urls.map((url, i) => ({ url, position: 100 + i })) },
      },
    }),
  ]);
  revalidatePath("/");
  redirect(`/items/${id}`);
}

export async function duplicateListing(fd: FormData) {
  const user = await requireUser();
  const src = await db.listing.findUnique({ where: { id: String(fd.get("id")) }, include: { images: true } });
  if (!src || src.sellerId !== user.id) return;
  const copy = await db.listing.create({
    data: {
      sellerId: user.id,
      title: src.title,
      description: src.description,
      price: src.price,
      category: src.category,
      brand: src.brand,
      size: src.size,
      condition: src.condition,
      color: src.color,
      sku: src.sku,
      quantity: 1,
      images: { create: src.images.map((i) => ({ url: i.url, position: i.position })) },
    },
  });
  redirect(`/items/${copy.id}/edit?copied=1`);
}

export async function deleteListing(fd: FormData) {
  const user = await requireUser();
  const id = String(fd.get("id"));
  await db.listing.updateMany({
    where: { id, sellerId: user.id, status: { in: ["ACTIVE", "SOLD"] } },
    data: { status: "DELETED" },
  });
  revalidatePath("/");
  redirect(`/dashboard`);
}

/** Reseller: Preise mehrerer Artikel auf einmal ändern (Rabatt in % oder fester Preis). */
export async function bulkUpdatePrices(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/dashboard");
  const ids = fd.getAll("ids").map(String);
  if (ids.length === 0) return { error: "Bitte mindestens einen Artikel auswählen." };
  const mode = fd.get("mode");
  const value = Number(String(fd.get("value") || "").replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) return { error: "Bitte einen gültigen Wert eingeben." };
  if (mode === "percent" && value >= 90) return { error: "Rabatt muss unter 90 % liegen." };

  const listings = await db.listing.findMany({ where: { id: { in: ids }, sellerId: user.id, status: "ACTIVE" } });
  await db.$transaction(
    listings.map((l) =>
      db.listing.update({
        where: { id: l.id },
        data: {
          price: Math.max(100, mode === "percent" ? Math.round(l.price * (1 - value / 100)) : Math.round(value * 100)),
        },
      }),
    ),
  );
  revalidatePath("/dashboard");
  revalidatePath("/");
  return { ok: `${listings.length} Artikel aktualisiert.` };
}

export async function toggleFavorite(fd: FormData) {
  const listingId = String(fd.get("listingId"));
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/items/${listingId}`);
  const key = { userId_listingId: { userId: user.id, listingId } };
  const existing = await db.favorite.findUnique({ where: key });
  if (existing) await db.favorite.delete({ where: key });
  else await db.favorite.create({ data: { userId: user.id, listingId } });
  revalidatePath("/", "layout");
}

/* ---------------------------------------------------------- Bulk-Import */

const BULK_MAX_ROWS = 200;

export async function bulkImport(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/sell/bulk");
  const csvFile = fd.get("csv");
  if (!(csvFile instanceof File) || csvFile.size === 0) return { error: "Bitte eine CSV-Datei auswählen." };
  if (csvFile.size > 2 * 1024 * 1024) return { error: "CSV-Datei ist größer als 2 MB." };

  const rows = parseCsv(await csvFile.text());
  if (rows.length < 2) return { error: "Die CSV-Datei enthält keine Artikel." };
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const body = rows.slice(1).filter((r) => r.some((c) => c.trim()));
  if (body.length > BULK_MAX_ROWS) return { error: `Maximal ${BULK_MAX_ROWS} Artikel pro Import.` };
  for (const col of ["titel", "beschreibung", "preis", "kategorie", "zustand", "bilder"]) {
    if (!header.includes(col)) return { error: `Spalte „${col}“ fehlt. Bitte die Vorlage verwenden.` };
  }

  // Vom Browser hochgeladene Bilder: Dateiname → URL
  const images = new Map<string, string>();
  try {
    const mapping = JSON.parse(String(fd.get("imageMap") || "{}")) as Record<string, string>;
    for (const [name, url] of Object.entries(mapping)) {
      if (!isOwnImageUrl(url)) return { error: "Ungültige Bild-URL." };
      images.set(name.toLowerCase(), url);
    }
  } catch {
    return { error: "Bilder konnten nicht zugeordnet werden." };
  }

  const errors: string[] = [];
  const valid: { data: z.infer<typeof listingSchema>; price: number; urls: string[] }[] = [];
  const catBySlugOrLabel = (v: string) =>
    CATEGORIES.find((c) => c.slug === v.trim().toLowerCase() || c.label.toLowerCase() === v.trim().toLowerCase())?.slug ?? v;

  body.forEach((row, i) => {
    const line = i + 2;
    const get = (k: string) => {
      const idx = header.indexOf(k);
      return idx >= 0 ? row[idx]?.trim() : undefined;
    };
    const parsed = listingSchema.safeParse({
      title: get("titel"),
      description: get("beschreibung"),
      category: catBySlugOrLabel(get("kategorie") ?? ""),
      condition: CONDITIONS.find((c) => c.toLowerCase() === (get("zustand") ?? "").toLowerCase()) ?? get("zustand"),
      brand: get("marke") || undefined,
      size: get("groesse") || get("größe") || undefined,
      color: get("farbe") || undefined,
      sku: get("artikelnummer") || undefined,
      quantity: get("stueckzahl") || get("stückzahl") || "1",
    });
    if (!parsed.success) return errors.push(`Zeile ${line}: ${parsed.error.issues[0].message}`);
    const price = parsePrice(get("preis"));
    if (typeof price === "string") return errors.push(`Zeile ${line}: ${price}`);
    const names = (get("bilder") ?? "").split("|").map((n) => n.trim().toLowerCase()).filter(Boolean);
    if (names.length === 0) return errors.push(`Zeile ${line}: keine Bilder angegeben.`);
    const missing = names.filter((n) => !images.has(n));
    if (missing.length) return errors.push(`Zeile ${line}: Bild(er) nicht hochgeladen: ${missing.join(", ")}`);
    valid.push({ data: parsed.data, price, urls: names.map((n) => images.get(n)!) });
  });

  if (errors.length) return { error: `Import abgebrochen – bitte korrigieren:\n${errors.slice(0, 15).join("\n")}${errors.length > 15 ? `\n… und ${errors.length - 15} weitere` : ""}` };

  await db.$transaction(
    valid.map((v) =>
      db.listing.create({
        data: {
          ...v.data,
          price: v.price,
          sellerId: user.id,
          images: { create: v.urls.map((url, position) => ({ url, position })) },
        },
      }),
    ),
  );
  revalidatePath("/");
  redirect(`/dashboard?imported=${valid.length}`);
}

/** Einfacher CSV-Parser (Trennzeichen ; oder , – Anführungszeichen werden unterstützt). */
function parseCsv(text: string): string[][] {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const sep = (firstLine.match(/;/g)?.length ?? 0) >= (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

/* ------------------------------------------------------------ Messages */

export async function startConversation(fd: FormData) {
  const listingId = String(fd.get("listingId"));
  const user = await requireUser(`/items/${listingId}`);
  const listing = await db.listing.findUnique({ where: { id: listingId } });
  if (!listing || listing.sellerId === user.id) redirect(`/items/${listingId}`);
  const convo = await db.conversation.upsert({
    where: { listingId_buyerId: { listingId, buyerId: user.id } },
    create: { listingId, buyerId: user.id, sellerId: listing.sellerId },
    update: {},
  });
  redirect(`/messages/${convo.id}`);
}

export async function sendMessage(fd: FormData) {
  const user = await requireUser();
  const conversationId = String(fd.get("conversationId"));
  const body = String(fd.get("body") || "").trim().slice(0, 2000);
  if (!body) return;
  const convo = await db.conversation.findUnique({ where: { id: conversationId } });
  if (!convo || (convo.buyerId !== user.id && convo.sellerId !== user.id)) return;
  await db.$transaction([
    db.message.create({ data: { conversationId, senderId: user.id, body } }),
    db.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } }),
  ]);
  revalidatePath(`/messages/${conversationId}`);
}

/* ------------------------------------------------------------ Checkout */

const addressSchema = z.object({
  shipName: z.string().trim().min(3, "Bitte vollständigen Namen angeben.").max(80),
  shipStreet: z.string().trim().min(3, "Bitte Straße und Hausnummer angeben.").max(100),
  shipZip: z.string().trim().regex(/^\d{5}$/, "PLZ muss 5 Ziffern haben."),
  shipCity: z.string().trim().min(2, "Bitte Ort angeben.").max(60),
});

export async function startCheckout(_: FormState, fd: FormData): Promise<FormState> {
  const listingId = String(fd.get("listingId"));
  const user = await requireUser(`/checkout/${listingId}`);
  const parsed = addressSchema.safeParse({
    shipName: fd.get("shipName"),
    shipStreet: fd.get("shipStreet"),
    shipZip: fd.get("shipZip"),
    shipCity: fd.get("shipCity"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const method = fd.get("paymentMethod");
  if (!isPaymentMethod(method)) return { error: "Bitte eine Zahlungsart wählen." };

  const listing = await db.listing.findUnique({
    where: { id: listingId },
    include: { seller: true, images: { orderBy: { position: "asc" }, take: 1 } },
  });
  if (!listing || listing.status !== "ACTIVE" || listing.quantity < 1) return { error: "Dieser Artikel ist nicht mehr verfügbar." };
  if (listing.sellerId === user.id) return { error: "Du kannst deinen eigenen Artikel nicht kaufen." };
  if (listing.seller.vacationMode) return { error: "Der Verkäufer ist gerade im Urlaub." };
  if (stripeEnabled && (!listing.seller.stripeAccountId || !listing.seller.payoutsEnabled)) {
    return { error: "Der Verkäufer hat sein Auszahlungskonto noch nicht eingerichtet. Schreib ihm eine Nachricht." };
  }

  // Ein Stück reservieren (atomar – verhindert Überverkauf)
  if (!(await reserveUnit(listingId))) return { error: "Jemand anderes kauft gerade das letzte Stück." };

  const amounts = calcOrder(listing.price, method);
  const order = await db.order.create({
    data: {
      listingId,
      buyerId: user.id,
      sellerId: listing.sellerId,
      ...amounts,
      ...parsed.data,
    },
  });

  if (!stripeEnabled) {
    // DEMO-MODUS: Zahlung wird sofort als erfolgreich simuliert.
    await markOrderPaid(order.id, { feeCents: amounts.paymentCostEstimate });
    redirect(`/orders/${order.id}?paid=1`);
  }

  let url: string | null = null;
  try {
    const image = listing.images[0]?.url;
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      locale: "de",
      customer_email: user.email,
      client_reference_id: order.id,
      // "card" zeigt automatisch auch Apple Pay & Google Pay an (im Dashboard aktivieren)
      payment_method_types: [PAYMENT_METHODS[method].stripeType],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: amounts.itemPrice,
            product_data: { name: listing.title, ...(image?.startsWith("http") ? { images: [image] } : {}) },
          },
        },
        { quantity: 1, price_data: { currency: "eur", unit_amount: amounts.shippingFee, product_data: { name: "Versand" } } },
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: amounts.buyerFee,
            product_data: { name: "Käuferschutz & Zahlungsgebühr (dein 50 %-Anteil)" },
          },
        },
      ],
      payment_intent_data: {
        // Geld bleibt auf der Plattform, bis der Käufer den Erhalt bestätigt.
        transfer_group: order.id,
        metadata: { orderId: order.id },
      },
      metadata: { orderId: order.id },
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
      success_url: appUrl(`/orders/${order.id}?paid=1`),
      cancel_url: appUrl(`/checkout/cancel?order=${order.id}`),
    });
    await db.order.update({ where: { id: order.id }, data: { stripeCheckoutId: session.id } });
    url = session.url;
  } catch (e) {
    console.error(e);
    await cancelPendingOrder(order.id);
    return { error: "Zahlung konnte nicht gestartet werden. Ist die Zahlungsart im Stripe-Dashboard aktiviert?" };
  }
  redirect(url!);
}

/* -------------------------------------------------------------- Orders */

async function getOrderFor(userId: string, orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || (order.buyerId !== userId && order.sellerId !== userId)) return null;
  return order;
}

export async function markShipped(fd: FormData) {
  const user = await requireUser();
  const order = await getOrderFor(user.id, String(fd.get("orderId")));
  if (!order || order.sellerId !== user.id || order.status !== "PAID") return;
  const tracking = String(fd.get("trackingNumber") || "").trim().slice(0, 60) || null;
  await db.order.update({
    where: { id: order.id },
    data: { status: "SHIPPED", shippedAt: new Date(), trackingNumber: tracking },
  });
  revalidatePath(`/orders/${order.id}`);
}

export async function confirmReceived(fd: FormData) {
  const user = await requireUser();
  const order = await getOrderFor(user.id, String(fd.get("orderId")));
  if (!order || order.buyerId !== user.id) return;
  await completeOrder(order.id);
  revalidatePath(`/orders/${order.id}`);
}

export async function reportProblem(fd: FormData) {
  const user = await requireUser();
  const order = await getOrderFor(user.id, String(fd.get("orderId")));
  if (!order || order.buyerId !== user.id || !["PAID", "SHIPPED"].includes(order.status)) return;
  const reason = String(fd.get("reason") || "").trim().slice(0, 1000) || "Keine Angabe";
  await db.order.update({ where: { id: order.id }, data: { status: "DISPUTED", disputeReason: reason } });
  revalidatePath(`/orders/${order.id}`);
}

export async function leaveReview(fd: FormData) {
  const user = await requireUser();
  const order = await getOrderFor(user.id, String(fd.get("orderId")));
  if (!order || order.buyerId !== user.id || order.status !== "COMPLETED") return;
  const rating = Math.min(5, Math.max(1, Number(fd.get("rating")) || 5));
  const text = String(fd.get("text") || "").trim().slice(0, 500) || null;
  await db.review.upsert({
    where: { orderId: order.id },
    create: { orderId: order.id, authorId: user.id, targetId: order.sellerId, rating, text },
    update: { rating, text },
  });
  revalidatePath(`/orders/${order.id}`);
}

/* ------------------------------------------------------------- Payouts */

export async function startStripeOnboarding() {
  const user = await requireUser("/settings/payouts");
  if (!stripeEnabled) redirect("/settings/payouts");

  let accountId = user.stripeAccountId;
  if (!accountId) {
    const account = await stripe().accounts.create({
      type: "express",
      country: "DE",
      email: user.email,
      business_type: "individual",
      capabilities: { transfers: { requested: true } },
      business_profile: { product_description: "Privatverkauf von Second-Hand-Artikeln" },
      metadata: { userId: user.id },
    });
    accountId = account.id;
    await db.user.update({ where: { id: user.id }, data: { stripeAccountId: accountId } });
  }

  const link = await stripe().accountLinks.create({
    account: accountId,
    type: "account_onboarding",
    refresh_url: appUrl("/settings/payouts"),
    return_url: appUrl("/settings/payouts?return=1"),
  });
  redirect(link.url);
}

export async function openStripeDashboard() {
  const user = await requireUser("/settings/payouts");
  if (!stripeEnabled || !user.stripeAccountId) redirect("/settings/payouts");
  const link = await stripe().accounts.createLoginLink(user.stripeAccountId);
  redirect(link.url);
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/settings");
  const name = String(fd.get("name") || "").trim().slice(0, 40);
  const city = String(fd.get("city") || "").trim().slice(0, 60) || null;
  const bio = String(fd.get("bio") || "").trim().slice(0, 500) || null;
  if (name.length < 2) return { error: "Name ist zu kurz." };
  await db.user.update({ where: { id: user.id }, data: { name, city, bio } });
  revalidatePath("/", "layout");
  return { ok: "Profil gespeichert." };
}

export async function toggleVacation() {
  const user = await requireUser("/dashboard");
  await db.user.update({ where: { id: user.id }, data: { vacationMode: !user.vacationMode } });
  revalidatePath("/", "layout");
}

const businessSchema = z.object({
  companyName: z.string().trim().min(2, "Bitte Firmen- bzw. Geschäftsnamen angeben.").max(100),
  legalAddress: z.string().trim().min(10, "Bitte vollständige Geschäftsadresse angeben.").max(300),
  vatId: z.string().trim().max(20).optional(),
  withdrawalPolicy: z.string().trim().min(50, "Bitte eine vollständige Widerrufsbelehrung angeben (min. 50 Zeichen).").max(10000),
});

export async function updateBusiness(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/settings/business");
  if (fd.get("isBusiness") !== "on") {
    await db.user.update({ where: { id: user.id }, data: { isBusiness: false } });
    revalidatePath("/", "layout");
    return { ok: "Du verkaufst jetzt als Privatperson." };
  }
  const parsed = businessSchema.safeParse({
    companyName: fd.get("companyName"),
    legalAddress: fd.get("legalAddress"),
    vatId: fd.get("vatId") || undefined,
    withdrawalPolicy: fd.get("withdrawalPolicy"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  await db.user.update({ where: { id: user.id }, data: { isBusiness: true, ...parsed.data, vatId: parsed.data.vatId ?? null } });
  revalidatePath("/", "layout");
  return { ok: "Gewerbliches Verkäuferkonto gespeichert. Dein Profil zeigt jetzt das Pro-Abzeichen." };
}

export async function updateTaxData(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/settings");
  const taxId = String(fd.get("taxId") || "").replace(/\s/g, "");
  const birth = String(fd.get("birthDate") || "");
  if (taxId && !/^\d{11}$/.test(taxId)) return { error: "Die Steuer-ID hat 11 Ziffern." };
  const birthDate = birth ? new Date(birth) : null;
  if (birthDate && Number.isNaN(birthDate.getTime())) return { error: "Ungültiges Geburtsdatum." };
  await db.user.update({ where: { id: user.id }, data: { taxId: taxId || null, birthDate } });
  return { ok: "Steuerdaten gespeichert." };
}

/* --------------------------------------------------------------- Admin */

async function requireAdmin() {
  const user = await requireUser("/admin");
  if (!user.isAdmin) redirect("/");
  return user;
}

export async function adminRefund(fd: FormData) {
  await requireAdmin();
  const { refundOrder } = await import("@/lib/orders");
  await refundOrder(String(fd.get("orderId")));
  revalidatePath("/admin");
}

export async function adminRelease(fd: FormData) {
  await requireAdmin();
  const orderId = String(fd.get("orderId"));
  // Streitfall zugunsten des Verkäufers: zurück auf SHIPPED und auszahlen
  await db.order.updateMany({ where: { id: orderId, status: "DISPUTED" }, data: { status: "SHIPPED" } });
  await completeOrder(orderId);
  revalidatePath("/admin");
}
