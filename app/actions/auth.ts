"use server";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { headers, cookies } from "next/headers";
import { isIP } from "node:net";

const cookieName = "zigizega_admin";
const pentestCookieName = "zigizega_pentest";
const sessionMaxAge = 60 * 60 * 12;
const pentestSessionMaxAge = 60 * 60 * 4;
const loginWindowMs = 15 * 60 * 1000;
const maxLoginAttempts = 5;
const maxTrackedLoginClients = 10_000;

type LoginAttemptWindow = { attempts: number; expiresAt: number };
// Used in local development and as a best-effort fallback if Redis is unavailable.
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
  const adminSessionValid = await isSessionValid(cookieName, getAdminPassword(), "admin", sessionMaxAge);
  if (!adminSessionValid) return false;

  // If both role cookies ever coexist, choose the least-privileged role.
  return !(await isPentestAuthenticated());
}

export async function isPentestAuthenticated() {
  return isSessionValid(pentestCookieName, getPentestPassword(), "pentest", pentestSessionMaxAge);
}

function loginClientKey(requestHeaders: Headers) {
  const candidate = requestHeaders.get("x-real-ip") || requestHeaders.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "";
  return isIP(candidate) ? candidate : "unknown";
}

async function checkDistributedLoginLimit(clientKey: string) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const endpoint = new URL(url);
  if (endpoint.protocol !== "https:") throw new Error("Login rate limit endpoint must use HTTPS");

  const identifier = createHmac("sha256", token).update(clientKey).digest("hex");
  const script = [
    "local count = redis.call('INCR', KEYS[1])",
    "if count == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end",
    "if count > tonumber(ARGV[2]) then return 0 end",
    "return 1"
  ].join("; ");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify([
      "EVAL",
      script,
      1,
      `ikastara:login:${identifier}`,
      loginWindowMs,
      maxLoginAttempts
    ]),
    signal: AbortSignal.timeout(1_500),
    redirect: "error",
    cache: "no-store"
  });

  if (!response.ok) throw new Error("Distributed login rate limit request failed");
  const result = await response.json() as { result?: unknown };
  if (result.result !== 0 && result.result !== 1) {
    throw new Error("Unexpected distributed login rate limit response");
  }
  return result.result === 1;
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

  const next = { attempts: 0, expiresAt: now + loginWindowMs };
  loginAttempts.set(clientKey, next);
  return next;
}

async function isLoginAttemptAllowed(clientKey: string, now: number) {
  try {
    const distributedResult = await checkDistributedLoginLimit(clientKey);
    if (distributedResult !== null) return distributedResult;
  } catch {
    // Keep login protected during a Redis outage; in-memory fallback is per worker only.
  }

  const attemptWindow = activeLoginAttemptWindow(clientKey, now);
  if (attemptWindow.attempts >= maxLoginAttempts) return false;
  attemptWindow.attempts += 1;
  return true;
}

export async function loginAdmin(formData: FormData) {
  const requestHeaders = await headers();
  const clientKey = loginClientKey(requestHeaders);
  const now = Date.now();
  if (!(await isLoginAttemptAllowed(clientKey, now))) {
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
    return {
      ok: false,
      message: "Kredensial tidak valid."
    };
  }

  const role = isPentestLogin ? "pentest" : "admin";
  const sessionPassword = isPentestLogin ? pentestPassword : expectedPassword;
  const sessionCookieName = isPentestLogin ? pentestCookieName : cookieName;
  const otherSessionCookieName = isPentestLogin ? cookieName : pentestCookieName;
  const maxAge = isPentestLogin ? pentestSessionMaxAge : sessionMaxAge;
  const expiresAt = Math.floor(Date.now() / 1000) + maxAge;
  const payload = `${expiresAt}.${randomBytes(32).toString("hex")}`;
  const token = `${payload}.${sessionSignature(payload, sessionPassword, role)}`;
  const cookieStore = await cookies();
  cookieStore.set(otherSessionCookieName, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/zigizega"
  });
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
