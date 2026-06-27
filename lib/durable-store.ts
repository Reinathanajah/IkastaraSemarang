import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { get, put, del } from "@vercel/blob";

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

export async function readDurableJson<T>(pathname: string, localFile: string, fallback: T): Promise<T> {
  if (hasBlobStorage()) {
    try {
      const result = await get(pathname, { access: "private" });
      if (result?.statusCode === 200) {
        return JSON.parse(await new Response(result.stream).text()) as T;
      }
    } catch (error) {
      console.warn(`Falling back to local ${pathname}:`, error);
    }
  }

  return readLocalJson(localFile, fallback);
}

export async function writeDurableJson<T>(pathname: string, localFile: string, data: T) {
  if (hasBlobStorage()) {
    await put(pathname, `${JSON.stringify(data, null, 2)}\n`, {
      access: "private",
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 60
    });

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
