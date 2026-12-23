import crypto from "crypto";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getRequiredEnv, getSupabaseAdmin } from "./supabase.js";

export const SESSION_COOKIE_NAME = "vrs_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

// Salted scrypt password hashing
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.trim().split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hexHash] = parts;
  const derived = crypto.scryptSync(password, salt.trim(), 64);
  const expected = Buffer.from(hexHash.trim(), "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

interface SessionPayload {
  sub: string;
  username: string;
  ver: string; // admin_users.updated_at for instant session invalidation
  exp: number;
}

function signToken(payload: SessionPayload): string {
  const secret = getRequiredEnv("AUTH_SECRET");
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

function verifyToken(token: string): SessionPayload | null {
  try {
    const secret = getRequiredEnv("AUTH_SECRET");
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;

    const expectedSig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.sub || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req: VercelRequest): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const cookies: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

export function setSessionCookie(
  req: VercelRequest,
  res: VercelResponse,
  user: { id: string; username: string; updated_at: string }
): void {
  const token = signToken({
    sub: user.id,
    username: user.username,
    ver: user.updated_at,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  });

  const isProd =
    process.env.NODE_ENV === "production" || req.headers["x-forwarded-proto"] === "https";

  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isProd) parts.push("Secure");

  res.setHeader("Set-Cookie", parts.join("; "));
}

export function clearSessionCookie(req: VercelRequest, res: VercelResponse): void {
  const isProd =
    process.env.NODE_ENV === "production" || req.headers["x-forwarded-proto"] === "https";

  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isProd) parts.push("Secure");

  res.setHeader("Set-Cookie", parts.join("; "));
}

export interface AuthenticatedAdmin {
  id: string;
  username: string;
  updated_at: string;
}

export async function requireAdminSession(
  req: VercelRequest,
  res: VercelResponse
): Promise<AuthenticatedAdmin | null> {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) {
    res.status(401).json({ error: "Authentication required" });
    return null;
  }

  const payload = verifyToken(rawToken);
  if (!payload) {
    res.status(401).json({ error: "Invalid or expired session" });
    return null;
  }

  const supabase = getSupabaseAdmin();
  const { data: user, error } = await supabase
    .from("admin_users")
    .select("id, username, updated_at")
    .eq("id", payload.sub)
    .single();

  if (error || !user || user.updated_at !== payload.ver) {
    res.status(401).json({ error: "Session invalidated. Please sign in again." });
    return null;
  }

  return user;
}

// Simple in-memory rate limiter for login attempts (per warm serverless instance)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 7;

export function getClientIp(req: VercelRequest): string {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.length > 0) {
    return xff.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

export function isLoginRateLimited(ip: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    return { limited: false, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return { limited: true, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { limited: false, retryAfterSec: 0 };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}
