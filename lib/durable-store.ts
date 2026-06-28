import { readFile, writeFile, mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { get, put, del, list, head } from "@vercel/blob";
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

function versionPrefix(pathname: string) {
  return pathname.replace(/\.json$/i, "");
}

function versionedJsonPath(pathname: string) {
  return `${versionPrefix(pathname)}/${Date.now()}-${randomUUID()}.json`;
}

async function readBlobText(pathname: string) {
  const result = await get(pathname, { access: "private" });
  if (result?.statusCode !== 200) return null;
  return new Response(result.stream).text();
}

export async function readDurableJson<T>(pathname: string, localFile: string, fallback: T): Promise<T> {
  noStore();
  if (hasBlobStorage()) {
    try {
      // Find latest snapshot
      const listed = await list({ prefix: `${versionPrefix(pathname)}/`, limit: 1000 });
      const latestSnapshot = listed.blobs
        .filter((blob) => blob.pathname.endsWith(".json"))
        .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())[0];

      // Find direct file
      let rawBlob;
      try {
        const headResult = await head(pathname);
        rawBlob = headResult;
      } catch (e) {
        // Ignored, might not exist yet
      }

      let targetPathname = pathname;
      if (latestSnapshot) {
        if (!rawBlob || latestSnapshot.uploadedAt.getTime() > rawBlob.uploadedAt.getTime()) {
          targetPathname = latestSnapshot.pathname;
        }
      }

      const text = await readBlobText(targetPathname);
      if (text) {
        return JSON.parse(text) as T;
      }
    } catch (error) {
      if (isVercelRuntime) throw error;
      console.warn(`Falling back to local ${pathname}:`, error);
    }
  }
  return readLocalJson(localFile, fallback);
}

export async function writeDurableJson<T>(pathname: string, localFile: string, data: T) {
  if (hasBlobStorage()) {
    // Write directly to the main path (Strong Consistency)
    await put(pathname, `${JSON.stringify(data, null, 2)}\n`, {
      access: "private",
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 0
    });

    // Cleanup old snapshots
    try {
      const listed = await list({ prefix: `${versionPrefix(pathname)}/`, limit: 1000 });
      const sorted = listed.blobs
        .filter((blob) => blob.pathname.endsWith(".json"));
      
      const toDelete = sorted.map((b) => b.url);
      if (toDelete.length > 0) {
        await del(toDelete);
      }
    } catch (error) {
      console.warn("Failed to cleanup old blobs:", error);
    }

    if (!isVercelRuntime) {
      await writeLocalJson(localFile, data);
    }
    return;
  }

  if (isVercelRuntime) {
    throw new Error("Durable storage is not configured. Add a Vercel Blob store and redeploy.");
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
    cacheControlMaxAge: 60 * 60 * 24 * 365
  });

  return blob.url;
}

export async function deleteBlobIfConfigured(urlOrPathname: string) {
  if (!hasBlobStorage()) return;
  await del(urlOrPathname);
}
