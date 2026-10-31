import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { get, put, del, list } from "@vercel/blob";
import { unstable_noStore as noStore } from "next/cache";

const isVercelRuntime = Boolean(process.env.VERCEL);

type BlobStore = "private" | "public";

function storeIdFor(store: BlobStore) {
  return store === "private"
    ? process.env.BLOB_STORE_ID
    : process.env.BLOB_PUBLIC_STORE_ID;
}

function readWriteTokenFor(store: BlobStore) {
  return store === "private"
    ? process.env.BLOB_READ_WRITE_TOKEN
    : process.env.BLOB_PUBLIC_READ_WRITE_TOKEN;
}

/**
 * Resolve credentials for one store. Vercel OIDC is shared by the project,
 * while each OIDC operation must name the store it should access.
 */
function blobOptionsFor(store: BlobStore) {
  const storeId = storeIdFor(store);
  const readWriteToken = readWriteTokenFor(store);

  if (storeId && (process.env.VERCEL_OIDC_TOKEN || isVercelRuntime)) {
    return { storeId };
  }

  if (readWriteToken) {
    return { token: readWriteToken };
  }

  return null;
}

export function hasBlobStorage() {
  return blobOptionsFor("private") !== null;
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
 * Read private application data from the private Blob store using fast listing.
 * We strictly maintain only 1 versioned file to avoid list() bloat.
 */
async function readBlobJson<T>(pathname: string): Promise<T | null> {
  const auth = blobOptionsFor("private");
  if (!auth) return null;

  const prefix = versionedJsonPath(pathname) + "/";
  try {
    // Fast list: only grab up to 5 items (should normally be 1).
    const listed = await list({ ...auth, prefix, limit: 5 });
    if (listed.blobs.length > 0) {
      // Find the newest.
      const newest = listed.blobs
        .filter((blob) => blob.pathname.endsWith(".json"))
        .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())[0];

      if (newest) {
        const result = await get(newest.pathname, { ...auth, access: "private" });
        if (result && result.statusCode === 200 && result.stream) {
          const text = await new Response(result.stream).text();
          if (text) return JSON.parse(text) as T;
        }
      }
    }
  } catch {
    // Ignore list errors and try the legacy path below.
  }

  // Fallback to the legacy path if no versioned file exists.
  try {
    const result = await get(pathname, { ...auth, access: "private" });
    if (result && result.statusCode === 200 && result.stream) {
      const text = await new Response(result.stream).text();
      if (text) return JSON.parse(text) as T;
    }
  } catch {
    // Ignore missing legacy files.
  }

  return null;
}

export async function readDurableJson<T>(
  pathname: string,
  localFile: string,
  fallback: T,
  options?: { dynamic?: boolean }
): Promise<T> {
  if (options?.dynamic !== false) {
    noStore();
  }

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
 * Write versioned application JSON to the private store and clean up older
 * versions so list() stays O(1).
 */
export async function writeDurableJson<T>(
  pathname: string,
  localFile: string,
  data: T
) {
  const auth = blobOptionsFor("private");
  if (auth) {
    const prefix = versionedJsonPath(pathname);
    const newVersionPath = `${prefix}/${Date.now()}.json`;

    // 1. Write the fresh version.
    await put(newVersionPath, JSON.stringify(data, null, 2), {
      ...auth,
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: "application/json",
    });

    // 2. Clean up older versions and the legacy file.
    try {
      const listed = await list({ ...auth, prefix: `${prefix}/`, limit: 10 });
      const toDelete = listed.blobs
        .filter((blob) => blob.pathname !== newVersionPath)
        .map((blob) => blob.url);

      toDelete.push(pathname);

      if (toDelete.length > 0) {
        await del(toDelete, auth);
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
  const auth = blobOptionsFor("public");
  if (!auth) return null;

  const blob = await put(pathname, body, {
    ...auth,
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: false,
    contentType,
    cacheControlMaxAge: 60 * 60 * 24 * 365,
  });

  return blob.url;
}

function normalizedStoreId(storeId: string | undefined) {
  return storeId?.replace(/^store_/, "").toLowerCase();
}

function storeForBlobUrl(urlOrPathname: string): BlobStore {
  try {
    const url = new URL(urlOrPathname);
    const storeIdFromUrl = normalizedStoreId(url.hostname.split(".")[0]);

    if (storeIdFromUrl && normalizedStoreId(storeIdFor("public")) === storeIdFromUrl) {
      return "public";
    }
    if (storeIdFromUrl && normalizedStoreId(storeIdFor("private")) === storeIdFromUrl) {
      return "private";
    }
  } catch {
    // Pathnames and invalid URLs use the original private-store default.
  }

  return "private";
}

export async function deleteBlobIfConfigured(urlOrPathname: string) {
  const auth = blobOptionsFor(storeForBlobUrl(urlOrPathname));
  if (!auth) return;
  await del(urlOrPathname, auth);
}
