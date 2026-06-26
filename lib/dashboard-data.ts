import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { CashflowData, EventsData, CashflowTransaction } from "./types";

const dataDir = path.join(process.cwd(), "data");
const eventsFile = path.join(dataDir, "events.json");
const cashflowFile = path.join(dataDir, "cashflow.json");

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
  startingBalance: 500000,
  transactions: {
    "3": { amount: -50000, desc: "Pembayaran biaya kebersihan sekretariat" },
    "7": { amount: 150000, desc: "Penerimaan iuran kas bulanan dari anggota" },
    "12": { amount: -25000, desc: "Pembelian perlengkapan ATK" },
    "15": { amount: -100000, desc: "Biaya konsumsi rapat rutin bulanan" },
    "22": { amount: 300000, desc: "Sumbangan donatur untuk kas Ikastara" },
    "28": { amount: -75000, desc: "Pengeluaran operasional mendadak" }
  }
};

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(file: string, data: T) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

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

export function normalizeEventsData(data: EventsData): EventsData {
  return {
    cards: (data.cards || [])
      .map((card) => ({
        img: cleanPublicImagePath(card.img) || "/assets/images/events/dragon3.webp",
        title: String(card.title || "").trim(),
        countdown: cleanOptionalString(card.countdown),
        eventDate: cleanOptionalString(card.eventDate),
        registrationStart: cleanOptionalString(card.registrationStart),
        registrationEnd: cleanOptionalString(card.registrationEnd),
        description: cleanOptionalString(card.description),
        carouselImages: card.carouselImages
          ? card.carouselImages.map(cleanPublicImagePath).filter((src): src is string => Boolean(src))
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
    startingBalance: Number(data.startingBalance || 0),
    transactions
  };
}

export function cashflowDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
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

export async function readEventsData() {
  return normalizeEventsData(await readJson(eventsFile, fallbackEvents));
}

export async function writeEventsData(data: EventsData) {
  await writeJson(eventsFile, normalizeEventsData(data));
}

export async function readCashflowData() {
  return normalizeCashflowData(await readJson(cashflowFile, fallbackCashflow));
}

export async function writeCashflowData(data: CashflowData) {
  await writeJson(cashflowFile, normalizeCashflowData(data));
}
