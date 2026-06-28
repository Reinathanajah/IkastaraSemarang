import { NextResponse } from "next/server";
import { list, get } from "@vercel/blob";

// TEMP DEBUG ROUTE — remove after confirming blob works
export async function GET() {
  const info: Record<string, unknown> = {
    VERCEL: process.env.VERCEL,
    BLOB_STORE_ID: process.env.BLOB_STORE_ID ? "SET" : "NOT SET",
    BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN ? "SET" : "NOT SET",
    VERCEL_OIDC_TOKEN: process.env.VERCEL_OIDC_TOKEN ? "SET" : "NOT SET",
  };

  try {
    const listed = await list({ prefix: "ikastara/data/", limit: 10 });
    info.blobList = listed.blobs.map((b) => ({
      pathname: b.pathname,
      uploadedAt: b.uploadedAt,
      size: b.size,
    }));
  } catch (e: unknown) {
    info.blobListError = String(e);
  }

  try {
    const result = await get("ikastara/data/events.json", { access: "private" });
    if (result && result.statusCode === 200 && result.stream) {
      const text = await new Response(result.stream).text();
      info.eventsJsonPreview = text.slice(0, 200);
    } else {
      info.eventsGetResult = result?.statusCode ?? "null";
    }
  } catch (e: unknown) {
    info.eventsGetError = String(e);
  }

  return NextResponse.json(info);
}
