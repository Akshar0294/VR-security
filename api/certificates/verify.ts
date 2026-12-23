import type { VercelRequest, VercelResponse } from "@vercel/node";
import { isValidCertificateType, normalizeVerifyCode } from "../_lib/certificates.js";
import { getSupabaseAdmin } from "../_lib/supabase.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const typeParam = typeof req.query.type === "string" ? req.query.type.trim() : "";
    const codeParam = typeof req.query.code === "string" ? req.query.code : "";

    if (!isValidCertificateType(typeParam)) {
      return res.status(400).json({ found: false, error: "Invalid certificate type." });
    }

    const normalized = normalizeVerifyCode(typeParam, codeParam);
    if (!normalized) {
      return res.status(404).json({ found: false });
    }

    const supabase = getSupabaseAdmin();
    const { data: cert, error } = await supabase
      .from("certificates")
      .select("id, type, suffix_number, full_code, holder_name, created_at")
      .eq("type", typeParam)
      .eq("full_code", normalized.full_code)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!cert) {
      return res.status(404).json({ found: false });
    }

    return res.status(200).json({
      found: true,
      certificate: {
        type: cert.type,
        suffix_number: cert.suffix_number,
        full_code: cert.full_code,
        holder_name: cert.holder_name,
        created_at: cert.created_at,
        file_url: `/api/certificates/file/${cert.type}/${encodeURIComponent(cert.full_code)}`,
      },
    });
  } catch (err) {
    console.error("Certificate verify error:", err);
    return res.status(500).json({ found: false, error: "Verification service error." });
  }
}
