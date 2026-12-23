import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  clearFailedLogins,
  getClientIp,
  isLoginRateLimited,
  recordFailedLogin,
  setSessionCookie,
  verifyPassword,
} from "../_lib/auth.js";
import { ensureInitialAdminSeeded, getSupabaseAdmin } from "../_lib/supabase.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const ip = getClientIp(req);
  const rateLimit = isLoginRateLimited(ip);
  if (rateLimit.limited) {
    res.setHeader("Retry-After", String(rateLimit.retryAfterSec));
    return res.status(429).json({
      error: `Too many failed login attempts. Try again in ${Math.ceil(
        rateLimit.retryAfterSec / 60
      )} minute(s).`,
    });
  }

  try {
    await ensureInitialAdminSeeded();

    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const supabase = getSupabaseAdmin();
    const escapedUsername = username.replace(/[%_\\]/g, "\\$&");
    const { data: admin, error } = await supabase
      .from("admin_users")
      .select("id, username, password_hash, updated_at")
      .ilike("username", escapedUsername)
      .maybeSingle();

    if (error || !admin || !verifyPassword(password, admin.password_hash)) {
      recordFailedLogin(ip);
      return res.status(401).json({ error: "Invalid username or password." });
    }

    clearFailedLogins(ip);
    setSessionCookie(req, res, {
      id: admin.id,
      username: admin.username,
      updated_at: admin.updated_at,
    });

    return res.status(200).json({
      authenticated: true,
      user: { id: admin.id, username: admin.username },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal server error during login." });
  }
}
