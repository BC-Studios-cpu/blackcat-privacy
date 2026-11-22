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
import { saveImage } from "@/lib/uploads";
import { parsePriceToCents } from "@/lib/format";
import { CATEGORIES, CONDITIONS } from "@/lib/config";
import { calcOrder } from "@/lib/fees";
import { appUrl, stripe, stripeEnabled } from "@/lib/stripe";
import { cancelPendingOrder, completeOrder, markOrderPaid } from "@/lib/orders";

export type FormState = { error?: string } | undefined;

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
  title: z.string().trim().min(3, "Titel ist zu kurz.").max(80),
  description: z.string().trim().min(10, "Beschreibung braucht mindestens 10 Zeichen.").max(2000),
  category: z.enum(CATEGORIES.map((c) => c.slug) as [string, ...string[]]),
  condition: z.enum(CONDITIONS as unknown as [string, ...string[]]),
  brand: z.string().trim().max(40).optional(),
  size: z.string().trim().max(20).optional(),
  color: z.string().trim().max(20).optional(),
});

export async function createListing(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/sell");
  const parsed = listingSchema.safeParse({
    title: fd.get("title"),
    description: fd.get("description"),
    category: fd.get("category"),
    condition: fd.get("condition"),
    brand: fd.get("brand") || undefined,
    size: fd.get("size") || undefined,
    color: fd.get("color") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const price = parsePriceToCents(String(fd.get("price") || ""));
  if (!price || price < 100) return { error: "Preis muss mindestens 1,00 € sein." };
  if (price > 1_000_000) return { error: "Preis ist zu hoch." };

  const files = fd.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { error: "Bitte mindestens ein Foto hochladen." };
  if (files.length > 10) return { error: "Maximal 10 Fotos." };

  let urls: string[];
  try {
    urls = await Promise.all(files.map(saveImage));
  } catch (e) {
    return { error: (e as Error).message };
  }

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

export async function deleteListing(fd: FormData) {
  const user = await requireUser();
  const id = String(fd.get("id"));
  await db.listing.updateMany({
    where: { id, sellerId: user.id, status: "ACTIVE" },
    data: { status: "DELETED" },
  });
  revalidatePath("/");
  redirect(`/member/${user.id}`);
}

export async function updatePrice(fd: FormData) {
  const user = await requireUser();
  const id = String(fd.get("id"));
  const price = parsePriceToCents(String(fd.get("price") || ""));
  if (!price || price < 100) return;
  await db.listing.updateMany({ where: { id, sellerId: user.id, status: "ACTIVE" }, data: { price } });
  revalidatePath(`/items/${id}`);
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
  const parsed = addressSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const listing = await db.listing.findUnique({
    where: { id: listingId },
    include: { seller: true, images: { orderBy: { position: "asc" }, take: 1 } },
  });
  if (!listing || listing.status !== "ACTIVE") return { error: "Dieser Artikel ist nicht mehr verfügbar." };
  if (listing.sellerId === user.id) return { error: "Du kannst deinen eigenen Artikel nicht kaufen." };
  if (stripeEnabled && (!listing.seller.stripeAccountId || !listing.seller.payoutsEnabled)) {
    return { error: "Der Verkäufer hat sein Auszahlungskonto noch nicht eingerichtet. Schreib ihm eine Nachricht." };
  }

  // Artikel reservieren (nur wenn noch ACTIVE – verhindert Doppelkäufe)
  const reserved = await db.listing.updateMany({
    where: { id: listingId, status: "ACTIVE" },
    data: { status: "RESERVED" },
  });
  if (reserved.count === 0) return { error: "Jemand anderes kauft diesen Artikel gerade." };

  const amounts = calcOrder(listing.price);
  const order = await db.order.create({
    data: {
      listingId,
      buyerId: user.id,
      sellerId: listing.sellerId,
      itemPrice: amounts.itemPrice,
      shippingFee: amounts.shippingFee,
      buyerProtectionFee: amounts.buyerProtectionFee,
      total: amounts.total,
      ...parsed.data,
    },
  });

  if (!stripeEnabled) {
    // DEMO-MODUS: Zahlung wird sofort als erfolgreich simuliert.
    await markOrderPaid(order.id);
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
      // Zahlungsarten (Karte, PayPal, Klarna, SEPA, Apple/Google Pay …)
      // werden im Stripe-Dashboard aktiviert und automatisch angeboten.
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: amounts.itemPrice,
            product_data: {
              name: listing.title,
              ...(image?.startsWith("http") ? { images: [image] } : {}),
            },
          },
        },
        {
          quantity: 1,
          price_data: { currency: "eur", unit_amount: amounts.shippingFee, product_data: { name: "Versand" } },
        },
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: amounts.buyerProtectionFee,
            product_data: { name: "Käuferschutz" },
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
    return { error: "Zahlung konnte nicht gestartet werden. Bitte später erneut versuchen." };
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

export async function updateProfile(fd: FormData) {
  const user = await requireUser("/settings");
  const name = String(fd.get("name") || "").trim().slice(0, 40);
  const city = String(fd.get("city") || "").trim().slice(0, 60) || null;
  const bio = String(fd.get("bio") || "").trim().slice(0, 500) || null;
  if (name.length < 2) return;
  await db.user.update({ where: { id: user.id }, data: { name, city, bio } });
  revalidatePath("/", "layout");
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
