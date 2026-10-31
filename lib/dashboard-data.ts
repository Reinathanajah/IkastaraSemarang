import path from "node:path";
import type { CashflowData, EventsData, CashflowTransaction } from "./types";
import { readDurableJson, writeDurableJson } from "./durable-store";

const dataDir = path.join(process.cwd(), "data");
const eventsFile = path.join(dataDir, "events.json");
const cashflowFile = path.join(dataDir, "cashflow.json");
const eventsBlobPath = "ikastara/data/events.json";
const cashflowBlobPath = "ikastara/data/cashflow.json";

const fallbackEvents: EventsData = {
  cards: [
    { 
      img: "/assets/images/events/dragon1.webp", 
      title: "Bukber Ikastara Semarang 2025",
      carouselImages: [
        "/assets/images/events/ev1.webp",
        "/assets/images/events/ev2.webp",
        "/assets/images/events/ev3.webp",
        "/assets/images/events/ev4.webp",
        "/assets/images/events/ev5.webp"
      ]
    },
    { img: "/assets/images/events/dragon2.webp", title: "Bukber Rumah Bonita", countdown: "3 days" }
  ]
};

const fallbackCashflow: CashflowData = {
  year: 2026,
  month: 6,
  startingBalance: 0,
  transactions: {
    "2026-06-03": { amount: -50000, desc: "Pembayaran biaya kebersihan sekretariat" },
    "2026-06-07": { amount: 150000, desc: "Penerimaan iuran kas bulanan dari anggota" },
    "2026-06-12": { amount: -25000, desc: "Pembelian perlengkapan ATK" },
    "2026-06-15": { amount: -100000, desc: "Biaya konsumsi rapat rutin bulanan" },
    "2026-06-22": { amount: 300000, desc: "Sumbangan donatur untuk kas Ikastara" },
    "2026-06-28": { amount: -75000, desc: "Pengeluaran operasional mendadak" }
  }
};

function cleanOptionalString(value: unknown) {
  const normalized = String(value || "").trim();
  return normalized || undefined;
}

function cleanExternalUrl(value: unknown) {
  const normalized = cleanOptionalString(value);
  if (!normalized) return undefined;

  try {
    const url = new URL(normalized);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function cleanPublicImagePath(value: unknown) {
  const normalized = cleanOptionalString(value);
  if (!normalized) return undefined;

  const allowedRoot = normalized.startsWith("/assets/images/") || normalized.startsWith("/uploads/");
  const safeShape = /^\/[A-Za-z0-9._~/-]+\.(?:avif|gif|jpe?g|png|webp)$/i.test(normalized);
  const hasTraversal = normalized.includes("..") || normalized.includes("\\") || normalized.includes("//") || normalized.includes("%");

  return allowedRoot && safeShape && !hasTraversal ? normalized : undefined;
}

function cleanBlobImageUrl(value: unknown) {
  const normalized = cleanOptionalString(value);
  if (!normalized) return undefined;

  try {
    const url = new URL(normalized);
    const safeBlobHost = url.protocol === "https:" && url.hostname.endsWith(".blob.vercel-storage.com");
    const safePath = /^\/[A-Za-z0-9._~/-]+\.(?:avif|gif|jpe?g|png|webp)$/i.test(url.pathname);
    const hasTraversal = url.pathname.includes("..") || url.pathname.includes("\\") || url.pathname.includes("//") || url.pathname.includes("%");
    return safeBlobHost && safePath && !hasTraversal ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function cleanImageSource(value: unknown) {
  return cleanPublicImagePath(value) || cleanBlobImageUrl(value);
}

export function normalizeEventsData(data: EventsData): EventsData {
  return {
    cards: (data.cards || [])
      .map((card) => ({
        img: cleanImageSource(card.img) || "/assets/images/events/dragon3.webp",
        title: String(card.title || "").trim(),
        countdown: cleanOptionalString(card.countdown),
        eventDate: cleanOptionalString(card.eventDate),
        registrationStart: cleanOptionalString(card.registrationStart),
        registrationEnd: cleanOptionalString(card.registrationEnd),
        description: cleanOptionalString(card.description),
        carouselImages: card.carouselImages
          ? card.carouselImages.map(cleanImageSource).filter((src): src is string => Boolean(src))
          : undefined,
        formUrl: cleanExternalUrl(card.formUrl)
      }))
      .filter((card) => card.img && card.title && card.title.toLowerCase() !== "coming soon!")
  };
}

export function normalizeCashflowData(data: CashflowData): CashflowData {
  const transactions: Record<string, CashflowTransaction> = {};

  for (const [key, transaction] of Object.entries(data.transactions || {})) {
    const normalizedKey = normalizeCashflowKey(key, Number(data.year || 2026), Number(data.month || 6));
    if (!normalizedKey) continue;

    const normalizedTransaction = {
      amount: Number(transaction.amount || 0),
      desc: String(transaction.desc || "").trim()
    };

    if (normalizedTransaction.desc) {
      transactions[normalizedKey] = normalizedTransaction;
    }
  }

  return {
    year: Number(data.year || 2026),
    month: Number(data.month || 6),
    startingBalance: 0,
    transactions
  };
}

export function cashflowDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Derive the calendar's default displayed month from the most recent transaction.
 * Falls back to stored year/month if no transactions exist.
 */
export function latestTransactionYearMonth(
  data: CashflowData
): { year: number; month: number } {
  const keys = Object.keys(data.transactions || {});
  if (keys.length === 0) return { year: data.year, month: data.month };

  // All keys are YYYY-MM-DD after normalization
  const sorted = keys.filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort();
  if (sorted.length === 0) return { year: data.year, month: data.month };

  const latest = sorted[sorted.length - 1];
  const [y, m] = latest.split("-").map(Number);
  return { year: y, month: m };
}

export function normalizeCashflowKey(key: string, fallbackYear: number, fallbackMonth: number) {
  if (/^\d{1,2}$/.test(key)) {
    const day = Number(key);
    return day >= 1 && day <= 31 ? cashflowDateKey(fallbackYear, fallbackMonth, day) : null;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(key)) {
    const [year, month, day] = key.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    if (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    ) {
      return key;
    }
  }

  return null;
}

export async function readEventsData(options?: { dynamic?: boolean }) {
  return normalizeEventsData(await readDurableJson(eventsBlobPath, eventsFile, fallbackEvents, options));
}

export async function writeEventsData(data: EventsData) {
  await writeDurableJson(eventsBlobPath, eventsFile, normalizeEventsData(data));
}

export async function readCashflowData(options?: { dynamic?: boolean }) {
  return normalizeCashflowData(await readDurableJson(cashflowBlobPath, cashflowFile, fallbackCashflow, options));
}

export async function writeCashflowData(data: CashflowData) {
  await writeDurableJson(cashflowBlobPath, cashflowFile, normalizeCashflowData(data));
}
