import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { get, put, del, list } from "@vercel/blob";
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

/** Strip .json extension to use as a prefix for versioned files. */
function versionPrefix(pathname: string) {
  return pathname.replace(/\.json$/i, "");
}

/**
 * Read from blob storage.
 *
 * Strategy: list versioned files (unique URLs → no CDN cache hit), take
 * newest. If none found, fall back to reading the legacy main-path blob.
 * Each versioned URL is brand-new, so CDN has no cached entry for it and
 * always returns the freshly-written content.
 */
async function readBlobJson<T>(pathname: string): Promise<T | null> {
  const prefix = versionPrefix(pathname) + "/";

  // 1. Try versioned files first (fresh URLs, guaranteed no CDN cache)
  try {
    const listed = await list({ prefix, limit: 100 });
    const newest = listed.blobs
      .filter((b) => b.pathname.endsWith(".json"))
      .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())[0];

    if (newest) {
      const result = await get(newest.pathname, { access: "private" });
      if (result && result.statusCode === 200 && result.stream) {
        const text = await new Response(result.stream).text();
        if (text) return JSON.parse(text) as T;
      }
    }
  } catch {
    // fall through to legacy path
  }

  // 2. Fall back to legacy main-path blob (may be 60s stale, but better than nothing)
  try {
    const result = await get(pathname, { access: "private" });
    if (result && result.statusCode === 200 && result.stream) {
      const text = await new Response(result.stream).text();
      if (text) return JSON.parse(text) as T;
    }
  } catch {
    // fall through
  }

  return null;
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
 * Write to blob storage.
 *
 * Strategy: ALWAYS write to a NEW unique versioned path. This avoids the
 * Vercel Blob CDN cache (min 60 s) that makes overwriting the same URL
 * return stale data on the next read. A brand-new URL is immediately
 * readable from origin with no cached entry.
 *
 * Keeps the 3 most recent versions; deletes the rest to save storage.
 */
export async function writeDurableJson<T>(
  pathname: string,
  localFile: string,
  data: T
) {
  if (hasBlobStorage()) {
    const prefix = versionPrefix(pathname);
    const versionPath = `${prefix}/${Date.now()}.json`;

    // Write to a new unique path — guaranteed fresh, no CDN cache collision
    await put(versionPath, JSON.stringify(data, null, 2), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: "application/json",
    });

    // Cleanup: keep only the 3 most recent versions
    try {
      const listed = await list({ prefix: `${prefix}/`, limit: 1000 });
      const sorted = listed.blobs
        .filter((b) => b.pathname.endsWith(".json"))
        .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());

      if (sorted.length > 3) {
        const toDelete = sorted.slice(3).map((b) => b.url);
        await del(toDelete);
      }
    } catch (cleanupErr) {
      // Non-fatal — stale versions will be cleaned up on the next write
      console.warn("Blob version cleanup (non-fatal):", cleanupErr);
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
