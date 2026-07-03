"use server";

import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "fs/promises";
import { join, resolve, sep } from "path";
import { isAdminAuthenticated } from "@/app/actions/auth";
import {
  cashflowDateKey,
  readCashflowData,
  readEventsData,
  writeCashflowData,
  writeEventsData
} from "@/lib/dashboard-data";
import { logActivity } from "@/lib/activity-data";
import { deleteBlobIfConfigured, putPublicBlob } from "@/lib/durable-store";

const maxUploadSize = 4 * 1024 * 1024;
const maxUploadFiles = 8;
const allowedUploads = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/avif", ".avif"]
]);
const uploadsDir = join(process.cwd(), "public", "uploads");

function detectUploadExtension(buffer: Buffer, mimeType: string) {
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff ? ".jpg" : null;
  }

  if (mimeType === "image/png") {
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return signature.every((byte, index) => buffer[index] === byte) ? ".png" : null;
  }

  if (mimeType === "image/webp") {
    return buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
      ? ".webp"
      : null;
  }

  if (mimeType === "image/avif") {
    const brand = buffer.subarray(4, 12).toString("ascii");
    return brand.startsWith("ftypavif") || brand.startsWith("ftypavis") ? ".avif" : null;
  }

  return null;
}

async function saveFile(file: File): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (file.size > maxUploadSize) return null;
  if (!allowedUploads.has(file.type)) return null;

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const ext = detectUploadExtension(buffer, file.type);
  if (!ext || ext !== allowedUploads.get(file.type)) return null;

  const filename = `${Date.now()}-${randomUUID()}${ext}`;
  try {
    const blobUrl = await putPublicBlob(`ikastara/uploads/${filename}`, buffer, file.type);
    if (blobUrl) return blobUrl;
  } catch (error) {
    console.error("Blob upload failed:", error);
    if (process.env.VERCEL) return null;
  }

  if (process.env.VERCEL) return null;

  const filePath = join(uploadsDir, filename);
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(filePath, buffer);
  return `/uploads/${filename}`;
}

async function deleteUploadedFile(imageUrl: string) {
  try {
    const url = new URL(imageUrl);
    if (url.protocol === "https:" && url.hostname.endsWith(".blob.vercel-storage.com")) {
      await deleteBlobIfConfigured(imageUrl);
      return;
    }
  } catch {
    // Local upload paths are handled below.
  }

  if (!imageUrl.startsWith("/uploads/")) return;

  const filePath = resolve(process.cwd(), "public", imageUrl.slice(1));
  const uploadRoot = resolve(uploadsDir);
  if (filePath !== uploadRoot && !filePath.startsWith(`${uploadRoot}${sep}`)) return;

  try {
    await unlink(filePath);
  } catch {
    // Missing files should not block data cleanup.
  }
}

function persistenceError(error: unknown) {
  console.error("Dashboard persistence failed:", error);
  return {
    ok: false,
    message: "Gagal menyimpan perubahan. Pastikan Vercel Blob sudah terhubung lalu redeploy."
  };
}

function cleanExternalUrl(value: FormDataEntryValue | null) {
  const normalized = cleanString(value);
  if (!normalized) return "";

  try {
    const url = new URL(normalized);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch {
    return "";
  }
}

async function requireAdmin() {
  if (!(await isAdminAuthenticated())) {
    return {
      ok: false,
      message: "Sesi admin tidak valid."
    };
  }

  return { ok: true };
}

function cleanString(value: FormDataEntryValue | null) {
  return String(value || "").trim();
}

function refreshPublicPages() {
  revalidatePath("/", "layout");
}

export async function addEventCard(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin.ok) return admin;

  const title = cleanString(formData.get("title"));
  const eventDate = cleanString(formData.get("eventDate"));
  const registrationStart = cleanString(formData.get("registrationStart"));
  const registrationEnd = cleanString(formData.get("registrationEnd"));
  const description = cleanString(formData.get("description"));
  const formUrl = cleanExternalUrl(formData.get("formUrl"));

  if (!title) {
    return {
      ok: false,
      message: "Title wajib diisi."
    };
  }

  const randomImages = ["/assets/images/events/dragon1.webp", "/assets/images/events/dragon2.webp", "/assets/images/events/dragon3.webp"];
  const img = randomImages[Math.floor(Math.random() * randomImages.length)];

  const files = (formData.getAll("images") as File[]).slice(0, maxUploadFiles);
  const carouselImages: string[] = [];
  for (const file of files) {
    if (file && file.size > 0) {
      const savedPath = await saveFile(file);
      if (savedPath) carouselImages.push(savedPath);
    }
  }

  const data = await readEventsData();
  data.cards.push({
    img,
    title,
    eventDate: eventDate || undefined,
    registrationStart: registrationStart || undefined,
    registrationEnd: registrationEnd || undefined,
    description: description || undefined,
    carouselImages: carouselImages.length > 0 ? carouselImages : undefined,
    formUrl: formUrl || undefined
  });
  try {
    await writeEventsData(data);
    await logActivity({
      type: "event",
      entityName: title,
      action: "ditambahkan",
      details: description || "Event baru ditambahkan"
    });
  } catch (error) {
    return persistenceError(error);
  }
  refreshPublicPages();

  return {
    ok: true,
    message: "Event card ditambahkan."
  };
}

export async function updateEventCard(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin.ok) return admin;

  const index = Number(formData.get("index"));
  const img = cleanString(formData.get("imgStr"));
  const title = cleanString(formData.get("title"));
  const eventDate = cleanString(formData.get("eventDate"));
  const registrationStart = cleanString(formData.get("registrationStart"));
  const registrationEnd = cleanString(formData.get("registrationEnd"));
  const description = cleanString(formData.get("description"));
  const formUrl = cleanExternalUrl(formData.get("formUrl"));

  if (Number.isNaN(index) || !title) {
    return { ok: false, message: "Data tidak lengkap." };
  }

  const data = await readEventsData();
  if (index >= 0 && index < data.cards.length) {
    const files = (formData.getAll("images") as File[]).slice(0, maxUploadFiles);
    const newCarouselImages: string[] = [];
    for (const file of files) {
      if (file && file.size > 0) {
        const savedPath = await saveFile(file);
        if (savedPath) newCarouselImages.push(savedPath);
      }
    }

    const existingCarousel = data.cards[index].carouselImages || [];
    const mergedCarousel = [...existingCarousel, ...newCarouselImages];

    data.cards[index] = { 
      img: img || data.cards[index].img, 
      title, 
      eventDate: eventDate || undefined,
      registrationStart: registrationStart || undefined,
      registrationEnd: registrationEnd || undefined,
      description: description || undefined,
      carouselImages: mergedCarousel.length > 0 ? mergedCarousel : undefined,
      formUrl: formUrl || undefined
    };
    try {
      await writeEventsData(data);
      await logActivity({
        type: "event",
        entityName: title,
        action: "diperbarui",
        details: description || "Detail event diperbarui"
      });
    } catch (error) {
      return persistenceError(error);
    }
    refreshPublicPages();
    return { ok: true, message: "Event card diperbarui." };
  }
  return { ok: false, message: "Event card tidak ditemukan." };
}

export async function deleteEventCard(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin.ok) return admin;

  const index = Number(formData.get("index"));
  if (Number.isNaN(index)) {
    return { ok: false, message: "Index tidak valid." };
  }

  const data = await readEventsData();
  if (index >= 0 && index < data.cards.length) {
    const cardTitle = data.cards[index].title;
    const [removedCard] = data.cards.splice(index, 1);
    try {
      await writeEventsData(data);
      for (const imageUrl of removedCard.carouselImages || []) {
        await deleteUploadedFile(imageUrl);
      }
      await logActivity({
        type: "event",
        entityName: cardTitle,
        action: "dihapus",
        details: "Event telah dihapus"
      });
    } catch (error) {
      return persistenceError(error);
    }
    refreshPublicPages();
    return { ok: true, message: "Event card dihapus." };
  }
  return { ok: false, message: "Event card tidak ditemukan." };
}

export async function deleteEventImage(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin.ok) return admin;

  const index = Number(formData.get("eventIndex"));
  const imageUrl = cleanString(formData.get("imageUrl"));
  if (Number.isNaN(index) || !imageUrl) return { ok: false, message: "Data tidak lengkap." };

  const data = await readEventsData();
  if (index >= 0 && index < data.cards.length) {
    const card = data.cards[index];
    if (card.carouselImages) {
      const imgIndex = card.carouselImages.indexOf(imageUrl);
      if (imgIndex > -1) {
        card.carouselImages.splice(imgIndex, 1);

        try {
          await writeEventsData(data);
          await deleteUploadedFile(imageUrl);
          await logActivity({
            type: "event",
            entityName: card.title,
            action: "diperbarui",
            details: "Menghapus gambar carousel"
          });
        } catch (error) {
          return persistenceError(error);
        }
        refreshPublicPages();
        return { ok: true, message: "Carousel image dihapus." };
      }
    }
  }
  return { ok: false, message: "Carousel image tidak ditemukan." };
}

export async function upsertCashflowTransaction(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin.ok) return admin;

  const year = Number(formData.get("year"));
  const month = Number(formData.get("month"));
  const date = Number(formData.get("date"));
  const sign = Number(formData.get("sign"));
  const amountVal = Number(formData.get("amount"));
  const desc = cleanString(formData.get("desc"));

  const lastDayOfMonth = new Date(year, month, 0).getDate();
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12 ||
    !Number.isInteger(date) ||
    date < 1 ||
    date > lastDayOfMonth ||
    !Number.isFinite(amountVal) ||
    !desc
  ) {
    return {
      ok: false,
      message: "Data harus valid."
    };
  }

  const amount = amountVal * (sign === -1 ? -1 : 1);
  const dateKey = cashflowDateKey(year, month, date);
  const oldDateKey = formData.get("dateKey") as string | null;

  const data = await readCashflowData();
  
  if (oldDateKey && oldDateKey !== dateKey && data.transactions[oldDateKey]) {
    delete data.transactions[oldDateKey];
  }
  
  data.transactions[dateKey] = { amount, desc };

  // Keep data.year and data.month in sync with the transaction being added/edited
  // so the homepage calendar always shows the correct month.
  data.year = year;
  data.month = month;
  
  const dateObj = new Date(year, month - 1, date);
  const formattedDate = dateObj.toLocaleString('en-US', { day: '2-digit', month: 'short' });

  try {
    await writeCashflowData(data);
    await logActivity({
      type: "cash",
      entityName: formattedDate,
      action: oldDateKey ? "diperbarui" : "ditambahkan",
      details: desc
    });
  } catch (error) {
    return persistenceError(error);
  }

  refreshPublicPages();

  return {
    ok: true,
    message: ""
  };
}

export async function updateCashflowMeta(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin.ok) return admin;

  const year = Number(formData.get("year"));
  const month = Number(formData.get("month"));
  const startingBalance = Number(formData.get("startingBalance"));

  if (
    !Number.isInteger(year) || year < 2018 || year > 2100 ||
    !Number.isInteger(month) || month < 1 || month > 12 ||
    !Number.isFinite(startingBalance)
  ) {
    return { ok: false, message: "Data meta tidak valid." };
  }

  const data = await readCashflowData();
  data.year = year;
  data.month = month;
  data.startingBalance = startingBalance;

  try {
    await writeCashflowData(data);
    await logActivity({
      type: "cash",
      entityName: `${year}-${String(month).padStart(2, "0")}`,
      action: "diperbarui",
      details: `Saldo awal: Rp ${startingBalance.toLocaleString("id-ID")}`
    });
  } catch (error) {
    return persistenceError(error);
  }

  refreshPublicPages();
  return { ok: true, message: "Meta kas diperbarui." };
}

export async function deleteCashflowTransaction(formData: FormData) {
  const admin = await requireAdmin();
  if (!admin.ok) return admin;

  const dateKey = cleanString(formData.get("dateKey"));
  if (!dateKey) {
    return { ok: false, message: "Key tidak valid." };
  }

  const data = await readCashflowData();
  if (data.transactions[dateKey]) {
    const transaction = data.transactions[dateKey];
    const [y, m, d] = dateKey.split('-');
    const dateObj = new Date(Number(y), Number(m) - 1, Number(d));
    const formattedDate = dateObj.toLocaleString('en-US', { day: '2-digit', month: 'short' });

    delete data.transactions[dateKey];

    try {
      await writeCashflowData(data);
      await logActivity({
        type: "cash",
        entityName: formattedDate,
        action: "dihapus",
        details: transaction.desc
      });
    } catch (error) {
      return persistenceError(error);
    }

    refreshPublicPages();
    return { ok: true, message: "Transaction dihapus." };
  }
  return { ok: false, message: "Transaction tidak ditemukan." };
}
