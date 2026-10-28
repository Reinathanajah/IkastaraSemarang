"use server";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { headers, cookies } from "next/headers";
import { isIP } from "node:net";

const cookieName = "zigizega_admin";
const sessionMaxAge = 60 * 60 * 12;
const loginWindowMs = 15 * 60 * 1000;
const maxLoginFailures = 5;
const maxTrackedLoginClients = 10_000;

type LoginAttemptWindow = { failures: number; expiresAt: number };
// This limits repeated attempts on a warm server instance without persisting client IPs.
// Production traffic spanning multiple instances should also use the deployment WAF limit.
const loginAttempts = new Map<string, LoginAttemptWindow>();

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "";
}

function sessionSignature(payload: string, password: string) {
  return createHmac("sha256", password).update(`zigizega:${payload}`).digest("hex");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function isAdminAuthenticated() {
  const password = getAdminPassword();
  if (!password) return false;

  const cookieStore = await cookies();
  const actual = cookieStore.get(cookieName)?.value || "";
  const [expiresAtText, nonce, signature, extra] = actual.split(".");
  if (
    extra !== undefined ||
    !/^\d{10}$/.test(expiresAtText || "") ||
    !/^[a-f0-9]{64}$/.test(nonce || "") ||
    !/^[a-f0-9]{64}$/.test(signature || "")
  ) {
    return false;
  }

  const expiresAt = Number(expiresAtText);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now || expiresAt > now + sessionMaxAge) {
    return false;
  }

  const payload = `${expiresAtText}.${nonce}`;
  return safeEqual(signature, sessionSignature(payload, password));
}

function loginClientKey(requestHeaders: Headers) {
  const candidate = requestHeaders.get("x-real-ip") || requestHeaders.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "";
  return isIP(candidate) ? candidate : "unknown";
}

function activeLoginAttemptWindow(clientKey: string, now: number) {
  const current = loginAttempts.get(clientKey);
  if (current && current.expiresAt > now) return current;

  loginAttempts.delete(clientKey);
  if (loginAttempts.size >= maxTrackedLoginClients) {
    for (const [key, window] of loginAttempts) {
      if (window.expiresAt <= now) loginAttempts.delete(key);
    }
    if (loginAttempts.size >= maxTrackedLoginClients) {
      const oldestKey = loginAttempts.keys().next().value;
      if (oldestKey !== undefined) loginAttempts.delete(oldestKey);
    }
  }

  const next = { failures: 0, expiresAt: now + loginWindowMs };
  loginAttempts.set(clientKey, next);
  return next;
}

export async function loginAdmin(formData: FormData) {
  const requestHeaders = await headers();
  const clientKey = loginClientKey(requestHeaders);
  const now = Date.now();
  const attemptWindow = activeLoginAttemptWindow(clientKey, now);
  if (attemptWindow.failures >= maxLoginFailures) {
    return {
      ok: false,
      message: "Terlalu banyak percobaan login. Coba lagi 15 menit kemudian."
    };
  }

  const password = String(formData.get("password") || "");
  const expectedPassword = getAdminPassword();

  if (!expectedPassword || !safeEqual(password, expectedPassword)) {
    attemptWindow.failures += 1;
    return {
      ok: false,
      message: "Password salah."
    };
  }

  loginAttempts.delete(clientKey);
  const expiresAt = Math.floor(Date.now() / 1000) + sessionMaxAge;
  const payload = `${expiresAt}.${randomBytes(32).toString("hex")}`;
  const token = `${payload}.${sessionSignature(payload, expectedPassword)}`;
  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, {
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
