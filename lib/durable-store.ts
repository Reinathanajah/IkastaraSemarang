import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { head, put, del } from "@vercel/blob";
import { unstable_noStore as noStore } from "next/cache";

const isVercelRuntime = Boolean(process.env.VERCEL);

export function hasBlobStorage() {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
    (process.env.VERCEL_OIDC_TOKEN && process.env.BLOB_STORE_ID)
  );
}

async function readLocalJson<T>(filePath: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(filePath, "utf8")) as T;
  } catch {
    return fallback;
  }
}

async function writeLocalJson<T>(filePath: string, data: T) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

/**
 * Read from blob storage using O(1) head() and fetch().
 * Appends a timestamp query to guarantee bypassing CDN/Next.js caches.
 */
async function readBlobJson<T>(pathname: string): Promise<T | null> {
  try {
    const meta = await head(pathname);
    if (!meta || !meta.downloadUrl) return null;

    const url = new URL(meta.downloadUrl);
    url.searchParams.set("t", Date.now().toString());

    const res = await fetch(url.toString(), { cache: "no-store" });
    if (!res.ok) return null;

    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function readDurableJson<T>(
  pathname: string,
  localFile: string,
  fallback: T
): Promise<T> {
  noStore();

  if (hasBlobStorage()) {
    try {
      const data = await readBlobJson<T>(pathname);
      if (data !== null) return data;
    } catch (error) {
      if (isVercelRuntime) throw error;
      console.warn(`Blob read failed for ${pathname}, falling back to local:`, error);
    }
  }

  return readLocalJson(localFile, fallback);
}

/**
 * Write to blob storage in O(1) time by overwriting the same path.
 */
export async function writeDurableJson<T>(
  pathname: string,
  localFile: string,
  data: T
) {
  if (hasBlobStorage()) {
    await put(pathname, JSON.stringify(data, null, 2), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });

    if (!isVercelRuntime) {
      await writeLocalJson(localFile, data);
    }
    return;
  }

  if (isVercelRuntime) {
    throw new Error(
      "Durable storage is not configured. Add a Vercel Blob store and redeploy."
    );
  }

  await writeLocalJson(localFile, data);
}

export async function putPublicBlob(
  pathname: string,
  body: Buffer,
  contentType: string
) {
  if (!hasBlobStorage()) return null;

  const blob = await put(pathname, body, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: false,
    contentType,
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  });

  return blob.url;
}

export async function deleteBlobIfConfigured(urlOrPathname: string) {
  if (!hasBlobStorage()) return;
  await del(urlOrPathname);
}
