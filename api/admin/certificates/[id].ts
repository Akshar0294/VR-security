import type { VercelRequest, VercelResponse } from "@vercel/node";
import { requireAdminSession } from "../../_lib/auth.js";
import {
  isValidCertificateType,
  normalizeAdminSuffix,
  validatePdfBuffer,
} from "../../_lib/certificates.js";
import { parseMultipartForm } from "../../_lib/multipart.js";
import { CERT_BUCKET, ensureCertBucket, getSupabaseAdmin } from "../../_lib/supabase.js";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const admin = await requireAdminSession(req, res);
    if (!admin) return;

    const id = typeof req.query.id === "string" ? req.query.id.trim() : "";
    if (!id) {
      return res.status(400).json({ error: "Certificate ID is required." });
    }

    const supabase = getSupabaseAdmin();

    const { data: existing, error: fetchError } = await supabase
      .from("certificates")
      .select("id, type, suffix_number, full_code, holder_name, pdf_path, created_at")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) {
      throw new Error(fetchError.message);
    }
    if (!existing) {
      return res.status(404).json({ error: "Certificate not found." });
    }

    if (req.method === "PATCH") {
      await ensureCertBucket();

      const contentType = req.headers["content-type"] || "";
      let fields: Record<string, string> = {};
      let uploadedFile:
        | { filename: string; mimeType: string; buffer: Buffer }
        | undefined;

      if (contentType.includes("multipart/form-data")) {
        const parsed = await parseMultipartForm(req);
        fields = parsed.fields;
        uploadedFile = parsed.file;
      } else {
        // Read raw JSON stream since bodyParser is disabled
        const chunks: Buffer[] = [];
        for await (const chunk of req) {
          chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
        }
        const raw = Buffer.concat(chunks).toString("utf8");
        fields = raw ? JSON.parse(raw) : {};
      }

      const nextType = fields.type && isValidCertificateType(fields.type) ? fields.type : existing.type;
      const nextSuffixRaw =
        typeof fields.suffix_number === "string" ? fields.suffix_number : existing.suffix_number;
      const nextHolderName =
        typeof fields.holder_name === "string" ? fields.holder_name.trim() : existing.holder_name;

      if (!nextHolderName) {
        return res.status(400).json({ error: "Holder name cannot be empty." });
      }

      const normalized = normalizeAdminSuffix(nextType, nextSuffixRaw);
      if (!normalized) {
        return res.status(400).json({
          error: "Certificate number must contain digits only (e.g. 001).",
        });
      }

      const targetPdfPath = `${nextType}/${normalized.full_code}.pdf`;

      if (uploadedFile) {
        const pdfCheck = validatePdfBuffer(uploadedFile.buffer);
        if (!pdfCheck.valid) {
          return res.status(400).json({ error: pdfCheck.reason });
        }

        const { error: uploadError } = await supabase.storage
          .from(CERT_BUCKET)
          .upload(targetPdfPath, uploadedFile.buffer, {
            contentType: "application/pdf",
            upsert: true,
          });

        if (uploadError) {
          throw new Error(`Storage upload failed: ${uploadError.message}`);
        }

        if (existing.pdf_path !== targetPdfPath) {
          await supabase.storage.from(CERT_BUCKET).remove([existing.pdf_path]);
        }
      } else if (existing.pdf_path !== targetPdfPath) {
        // Move existing PDF to the new path if type or number changed
        const { error: moveError } = await supabase.storage
          .from(CERT_BUCKET)
          .move(existing.pdf_path, targetPdfPath);
        if (moveError) {
          throw new Error(`Failed to move PDF in storage: ${moveError.message}`);
        }
      }

      const { data: updated, error: updateError } = await supabase
        .from("certificates")
        .update({
          type: nextType,
          suffix_number: normalized.suffix_number,
          full_code: normalized.full_code,
          holder_name: nextHolderName,
          pdf_path: targetPdfPath,
        })
        .eq("id", id)
        .select("id, type, suffix_number, full_code, holder_name, pdf_path, created_at")
        .single();

      if (updateError) {
        if (updateError.code === "23505") {
          return res.status(409).json({
            error: `Certificate ${normalized.full_code} already exists.`,
          });
        }
        throw new Error(updateError.message);
      }

      return res.status(200).json({ certificate: updated });
    }

    if (req.method === "DELETE") {
      await ensureCertBucket();

      const dbDeletePromise = supabase.from("certificates").delete().eq("id", id);
      const storageDeletePromise = existing.pdf_path
        ? supabase.storage.from(CERT_BUCKET).remove([existing.pdf_path])
        : Promise.resolve({ data: null, error: null });

      const [dbResult, storageResult] = await Promise.allSettled([
        dbDeletePromise,
        storageDeletePromise,
      ]);

      if (dbResult.status === "rejected") {
        throw new Error(
          dbResult.reason instanceof Error
            ? dbResult.reason.message
            : "Database delete failed."
        );
      }
      if (dbResult.value.error) {
        throw new Error(dbResult.value.error.message);
      }

      if (storageResult.status === "rejected") {
        console.warn("Storage delete warning:", storageResult.reason);
      } else if (storageResult.value.error) {
        console.warn("Storage delete warning:", storageResult.value.error.message);
      }

      return res.status(200).json({ success: true });
    }

    res.setHeader("Allow", "PATCH, DELETE");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("Admin certificate [id] error:", err);
    const message = err instanceof Error ? err.message : "Internal server error.";
    return res.status(500).json({ error: message });
  }
}
