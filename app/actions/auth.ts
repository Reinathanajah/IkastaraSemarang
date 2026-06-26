"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "zigizega_admin";
const sessionMaxAge = 60 * 60 * 12;

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "";
}

function sessionToken() {
  const password = getAdminPassword();
  if (!password) return "";
  return createHash("sha256").update(`zigizega:${password}`).digest("hex");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function isAdminAuthenticated() {
  const expected = sessionToken();
  if (!expected) return false;

  const cookieStore = await cookies();
  const actual = cookieStore.get(cookieName)?.value || "";
  return Boolean(actual && safeEqual(actual, expected));
}

export async function loginAdmin(formData: FormData) {
  const password = String(formData.get("password") || "");
  const expectedPassword = getAdminPassword();

  if (!expectedPassword || !safeEqual(password, expectedPassword)) {
    return {
      ok: false,
      message: "Password salah."
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(cookieName, sessionToken(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: sessionMaxAge,
    path: "/zigizega"
  });

  return { ok: true };
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  cookieStore.set(cookieName, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/zigizega"
  });
  return { ok: true };
}
