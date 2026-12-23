import type { VercelRequest, VercelResponse } from "@vercel/node";
import { isValidCertificateType, normalizeVerifyCode } from "../../../_lib/certificates.js";
import { CERT_BUCKET, getSupabaseAdmin } from "../../../_lib/supabase.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const typeParam = typeof req.query.type === "string" ? req.query.type.trim() : "";
    const codeParam = typeof req.query.code === "string" ? req.query.code : "";
    const isDownload = req.query.download === "1" || req.query.download === "true";

    if (!isValidCertificateType(typeParam)) {
      return res.status(400).json({ error: "Invalid certificate type." });
    }

    const normalized = normalizeVerifyCode(typeParam, codeParam);
    if (!normalized) {
      return res.status(404).json({ error: "Certificate not found." });
    }

    const supabase = getSupabaseAdmin();
    const { data: cert, error } = await supabase
      .from("certificates")
      .select("full_code, pdf_path")
      .eq("type", typeParam)
      .eq("full_code", normalized.full_code)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!cert || !cert.pdf_path) {
      return res.status(404).json({ error: "Certificate not found." });
    }

    const { data: blob, error: downloadError } = await supabase.storage
      .from(CERT_BUCKET)
      .download(cert.pdf_path);

    if (downloadError || !blob) {
      console.error("Storage download error:", downloadError?.message);
      return res.status(404).json({ error: "Certificate PDF file not found in storage." });
    }

    const arrayBuffer = await blob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const disposition = isDownload ? "attachment" : "inline";
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Length", String(buffer.length));
    res.setHeader(
      "Content-Disposition",
      `${disposition}; filename="${cert.full_code}.pdf"`
    );
    res.setHeader("Cache-Control", "no-store, private");
    res.setHeader("X-Content-Type-Options", "nosniff");

    return res.status(200).send(buffer);
  } catch (err) {
    console.error("Certificate file stream error:", err);
    return res.status(500).json({ error: "Failed to stream certificate PDF." });
  }
}
