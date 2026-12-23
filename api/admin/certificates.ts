import type { VercelRequest, VercelResponse } from "@vercel/node";
import { requireAdminSession } from "../_lib/auth.js";
import {
  isValidCertificateType,
  normalizeAdminSuffix,
  validatePdfBuffer,
} from "../_lib/certificates.js";
import { parseMultipartForm } from "../_lib/multipart.js";
import { CERT_BUCKET, ensureCertBucket, getSupabaseAdmin } from "../_lib/supabase.js";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const admin = await requireAdminSession(req, res);
    if (!admin) return;

    const supabase = getSupabaseAdmin();

    if (req.method === "GET") {
      const typeParam = typeof req.query.type === "string" ? req.query.type : "";
      const searchParam = typeof req.query.search === "string" ? req.query.search.trim() : "";

      let query = supabase
        .from("certificates")
        .select("id, type, suffix_number, full_code, holder_name, pdf_path, created_at")
        .order("created_at", { ascending: false });

      if (typeParam && isValidCertificateType(typeParam)) {
        query = query.eq("type", typeParam);
      }

      if (searchParam) {
        const sanitized = searchParam.replace(/[%_]/g, "\\$&");
        query = query.or(
          `full_code.ilike.%${sanitized}%,holder_name.ilike.%${sanitized}%,suffix_number.ilike.%${sanitized}%`
        );
      }

      const { data, error } = await query;
      if (error) {
        throw new Error(error.message);
      }

      return res.status(200).json({ certificates: data ?? [] });
    }

    if (req.method === "POST") {
      await ensureCertBucket();

      const { fields, file } = await parseMultipartForm(req);
      const typeRaw = fields.type;
      const suffixRaw = fields.suffix_number || "";
      const holderName = (fields.holder_name || "").trim();

      if (!isValidCertificateType(typeRaw)) {
        return res.status(400).json({ error: "Invalid certificate type. Must be course or internship." });
      }

      const normalized = normalizeAdminSuffix(typeRaw, suffixRaw);
      if (!normalized) {
        return res.status(400).json({
          error: "Certificate number must contain digits only (e.g. 001).",
        });
      }

      if (!holderName) {
        return res.status(400).json({ error: "Holder name is required." });
      }

      if (!file) {
        return res.status(400).json({ error: "A PDF certificate file is required." });
      }

      const pdfCheck = validatePdfBuffer(file.buffer);
      if (!pdfCheck.valid) {
        return res.status(400).json({ error: pdfCheck.reason });
      }

      const pdfPath = `${typeRaw}/${normalized.full_code}.pdf`;

      // Check uniqueness before uploading
      const { data: existing } = await supabase
        .from("certificates")
        .select("id")
        .eq("type", typeRaw)
        .eq("full_code", normalized.full_code)
        .maybeSingle();

      if (existing) {
        return res.status(409).json({
          error: `Certificate ${normalized.full_code} already exists for ${typeRaw}.`,
        });
      }

      const { error: uploadError } = await supabase.storage
        .from(CERT_BUCKET)
        .upload(pdfPath, file.buffer, {
          contentType: "application/pdf",
          upsert: true,
        });

      if (uploadError) {
        throw new Error(`Storage upload failed: ${uploadError.message}`);
      }

      const { data: inserted, error: insertError } = await supabase
        .from("certificates")
        .insert({
          type: typeRaw,
          suffix_number: normalized.suffix_number,
          full_code: normalized.full_code,
          holder_name: holderName,
          pdf_path: pdfPath,
        })
        .select("id, type, suffix_number, full_code, holder_name, pdf_path, created_at")
        .single();

      if (insertError) {
        await supabase.storage.from(CERT_BUCKET).remove([pdfPath]);
        if (insertError.code === "23505") {
          return res.status(409).json({
            error: `Certificate ${normalized.full_code} already exists.`,
          });
        }
        throw new Error(insertError.message);
      }

      return res.status(201).json({ certificate: inserted });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("Admin certificates error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return res.status(500).json({ error: message });
  }
}
