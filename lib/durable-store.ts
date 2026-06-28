import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { put, del, list, head } from "@vercel/blob";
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
 * Read JSON from Vercel Blob using the blob's public/private URL via fetch.
 * We use `head()` to get the URL, then fetch() directly — this bypasses
 * the Vercel Edge CDN cache entirely since we go origin-direct with auth headers.
 */
async function readBlobJson<T>(pathname: string): Promise<T | null> {
  let blobUrl: string;
  try {
    const meta = await head(pathname);
    blobUrl = meta.url;
  } catch {
    // Blob doesn't exist yet
    return null;
  }

  // Fetch with cache: 'no-store' to bypass ALL caches
  const res = await fetch(blobUrl, {
    headers: {
      Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN ?? ""}`,
    },
    cache: "no-store",
  });

  if (!res.ok) return null;
  return res.json() as Promise<T>;
}

export async function readDurableJson<T>(pathname: string, localFile: string, fallback: T): Promise<T> {
  // Tell Next.js Data Cache: do NOT cache this call at all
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

export async function writeDurableJson<T>(pathname: string, localFile: string, data: T) {
  if (hasBlobStorage()) {
    // Overwrite the single canonical file. cacheControlMaxAge minimum is 60s per Vercel docs,
    // but we bypass the CDN cache on reads using direct auth-header fetches anyway.
    await put(pathname, JSON.stringify(data, null, 2), {
      access: "private",
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60,
    });

    // Cleanup any old snapshot-style files that previous versions left behind
    try {
      const prefix = pathname.replace(/\.json$/i, "") + "/";
      const listed = await list({ prefix, limit: 1000 });
      const toDelete = listed.blobs.map((b) => b.url);
      if (toDelete.length > 0) {
        await del(toDelete);
      }
    } catch (cleanupErr) {
      console.warn("Blob snapshot cleanup failed (non-fatal):", cleanupErr);
    }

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

export async function putPublicBlob(pathname: string, body: Buffer, contentType: string) {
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
