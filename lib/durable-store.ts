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

function versionedJsonPath(pathname: string) {
  return pathname.replace(/\.json$/i, "");
}

/**
 * Read from blob storage using extremely fast listing.
 * We strictly maintain only 1 versioned file to avoid list() bloat.
 */
async function readBlobJson<T>(pathname: string): Promise<T | null> {
  const prefix = versionedJsonPath(pathname) + "/";
  try {
    // Fast list: only grab up to 5 items (should normally be 1)
    const listed = await list({ prefix, limit: 5 });
    if (listed.blobs.length > 0) {
      // Find the newest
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
    }
  } catch {
    // ignore list errors
  }

  // Fallback to legacy path if no versioned file exists
  try {
    const result = await get(pathname, { access: "private" });
    if (result && result.statusCode === 200 && result.stream) {
      const text = await new Response(result.stream).text();
      if (text) return JSON.parse(text) as T;
    }
  } catch {
    // ignore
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
 * Write to a UNIQUE path to bypass the 60s CDN cache on overwrites.
 * Then immediately aggressively delete ALL older versions so list() stays O(1).
 */
export async function writeDurableJson<T>(
  pathname: string,
  localFile: string,
  data: T
) {
  if (hasBlobStorage()) {
    const prefix = versionedJsonPath(pathname);
    const newVersionPath = `${prefix}/${Date.now()}.json`;

    // 1. Write the fresh new version
    await put(newVersionPath, JSON.stringify(data, null, 2), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: "application/json",
    });

    // 2. Aggressively clean up older versions and legacy file
    try {
      // Small limit since we clean up every time; max 10 to catch stragglers
      const listed = await list({ prefix: `${prefix}/`, limit: 10 });
      const toDelete = listed.blobs
        .filter((b) => b.pathname !== newVersionPath)
        .map((b) => b.url);
      
      // Also delete the legacy file if it exists to keep things clean
      toDelete.push(pathname);

      if (toDelete.length > 0) {
        await del(toDelete);
      }
    } catch (cleanupErr) {
      console.warn("Blob cleanup error (non-fatal):", cleanupErr);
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
