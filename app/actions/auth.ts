"use server";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { headers, cookies } from "next/headers";
import { isIP } from "node:net";

const cookieName = "zigizega_admin";
const pentestCookieName = "zigizega_pentest";
const sessionMaxAge = 60 * 60 * 12;
const pentestSessionMaxAge = 60 * 60 * 4;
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

function getPentestPassword() {
  return process.env.PENTEST_USER_PASSWORD || "";
}

function getPentestUsername() {
  return process.env.PENTEST_USER_USERNAME || "pentest";
}

function sessionSignature(payload: string, password: string, role: "admin" | "pentest") {
  const signedPayload = role === "admin" ? `zigizega:${payload}` : `zigizega:${role}:${payload}`;
  return createHmac("sha256", password).update(signedPayload).digest("hex");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

async function isSessionValid(
  name: string,
  password: string,
  role: "admin" | "pentest",
  maxAge: number
) {
  if (!password) return false;

  const cookieStore = await cookies();
  const actual = cookieStore.get(name)?.value || "";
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
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now || expiresAt > now + maxAge) {
    return false;
  }

  const payload = `${expiresAtText}.${nonce}`;
  return safeEqual(signature, sessionSignature(payload, password, role));
}

export async function isAdminAuthenticated() {
  return isSessionValid(cookieName, getAdminPassword(), "admin", sessionMaxAge);
}

export async function isPentestAuthenticated() {
  return isSessionValid(pentestCookieName, getPentestPassword(), "pentest", pentestSessionMaxAge);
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
  const username = String(formData.get("username") || "").trim();
  const expectedPassword = getAdminPassword();
  const pentestPassword = getPentestPassword();
  const pentestUsername = getPentestUsername();

  const isPentestLogin = Boolean(
    username &&
    pentestPassword &&
    pentestUsername &&
    username === pentestUsername &&
    !safeEqual(pentestPassword, expectedPassword) &&
    safeEqual(password, pentestPassword)
  );

  const isAdminLogin = Boolean(!username && expectedPassword && safeEqual(password, expectedPassword));

  if (!isPentestLogin && !isAdminLogin) {
    attemptWindow.failures += 1;
    return {
      ok: false,
      message: "Kredensial tidak valid."
    };
  }

  loginAttempts.delete(clientKey);
  const role = isPentestLogin ? "pentest" : "admin";
  const sessionPassword = isPentestLogin ? pentestPassword : expectedPassword;
  const sessionCookieName = isPentestLogin ? pentestCookieName : cookieName;
  const maxAge = isPentestLogin ? pentestSessionMaxAge : sessionMaxAge;
  const expiresAt = Math.floor(Date.now() / 1000) + maxAge;
  const payload = `${expiresAt}.${randomBytes(32).toString("hex")}`;
  const token = `${payload}.${sessionSignature(payload, sessionPassword, role)}`;
  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge,
    path: "/zigizega"
  });

  return { ok: true };
}

export async function logoutAdmin() {
  const cookieStore = await cookies();
  for (const name of [cookieName, pentestCookieName]) {
    cookieStore.set(name, "", {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
      path: "/zigizega"
    });
  }
  return { ok: true };
}
