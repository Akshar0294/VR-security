import type { VercelRequest, VercelResponse } from "@vercel/node";
import { requireAdminSession } from "../_lib/auth.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const admin = await requireAdminSession(req, res);
    if (!admin) return;

    return res.status(200).json({
      authenticated: true,
      user: { id: admin.id, username: admin.username },
    });
  } catch (err) {
    console.error("Session check error:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
}
