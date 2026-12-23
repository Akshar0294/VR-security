import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  clearSessionCookie,
  hashPassword,
  requireAdminSession,
  verifyPassword,
} from "../_lib/auth.js";
import { getSupabaseAdmin } from "../_lib/supabase.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "PATCH") {
    res.setHeader("Allow", "PATCH");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const admin = await requireAdminSession(req, res);
    if (!admin) return;

    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newUsername = typeof body.newUsername === "string" ? body.newUsername.trim() : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!currentPassword) {
      return res.status(400).json({ error: "Current password is required." });
    }

    if (!newUsername && !newPassword) {
      return res.status(400).json({ error: "Provide a new username or new password to update." });
    }

    if (newUsername && newUsername.length < 3) {
      return res.status(400).json({ error: "Username must be at least 3 characters." });
    }

    if (newPassword && newPassword.length < 8) {
      return res.status(400).json({ error: "New password must be at least 8 characters." });
    }

    const supabase = getSupabaseAdmin();
    const { data: userRow, error: fetchError } = await supabase
      .from("admin_users")
      .select("id, username, password_hash")
      .eq("id", admin.id)
      .single();

    if (fetchError || !userRow) {
      return res.status(404).json({ error: "Admin account not found." });
    }

    if (!verifyPassword(currentPassword, userRow.password_hash)) {
      return res.status(403).json({ error: "Current password is incorrect." });
    }

    const updates: { username?: string; password_hash?: string; updated_at: string } = {
      updated_at: new Date().toISOString(),
    };
    if (newUsername) updates.username = newUsername;
    if (newPassword) updates.password_hash = hashPassword(newPassword);

    const { error: updateError } = await supabase
      .from("admin_users")
      .update(updates)
      .eq("id", admin.id);

    if (updateError) {
      if (updateError.code === "23505") {
        return res.status(409).json({ error: "That username is already in use." });
      }
      throw new Error(updateError.message);
    }

    // Rotate/invalidate session cookie so user must sign in again
    clearSessionCookie(req, res);

    return res.status(200).json({
      success: true,
      reauthRequired: true,
      message: "Account updated. Please sign in again with your new credentials.",
    });
  } catch (err) {
    console.error("Account update error:", err);
    return res.status(500).json({ error: "Failed to update account settings." });
  }
}
