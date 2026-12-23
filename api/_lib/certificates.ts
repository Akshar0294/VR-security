import { MAX_PDF_BYTES } from "./supabase.js";

export type CertificateType = "course" | "internship";

export const CERT_PREFIXES: Record<CertificateType, string> = {
  course: "ID-VRS-",
  internship: "VRS-INT-",
};

export function isValidCertificateType(value: unknown): value is CertificateType {
  return value === "course" || value === "internship";
}

/**
 * Admin form rule: accepts ONLY the numeric suffix (e.g. "001" or "07")
 * and builds the full code using the locked prefix.
 */
export function normalizeAdminSuffix(
  type: CertificateType,
  rawSuffix: string
): { suffix_number: string; full_code: string } | null {
  const trimmed = rawSuffix.trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }
  return {
    suffix_number: trimmed,
    full_code: `${CERT_PREFIXES[type]}${trimmed}`,
  };
}

/**
 * Public /verify rule: accepts EITHER the full code (e.g. "ID-VRS-007")
 * OR just the numeric suffix (e.g. "007"), normalized with the selected prefix.
 */
export function normalizeVerifyCode(
  type: CertificateType,
  rawInput: string
): { suffix_number: string; full_code: string } | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  const prefix = CERT_PREFIXES[type];
  const upper = trimmed.toUpperCase();

  let suffix = trimmed;
  if (upper.startsWith(prefix)) {
    suffix = trimmed.slice(prefix.length).trim();
  }

  if (!/^\d+$/.test(suffix)) {
    return null;
  }

  return {
    suffix_number: suffix,
    full_code: `${prefix}${suffix}`,
  };
}

/**
 * Validates that an uploaded buffer is <= 10 MB and starts with %PDF- magic bytes.
 */
export function validatePdfBuffer(buffer: Buffer): { valid: boolean; reason?: string } {
  if (!buffer || buffer.length === 0) {
    return { valid: false, reason: "Uploaded file is empty." };
  }
  if (buffer.length > MAX_PDF_BYTES) {
    return { valid: false, reason: "PDF exceeds the 10 MB maximum file size." };
  }
  const header = buffer.subarray(0, 5).toString("ascii");
  if (header !== "%PDF-") {
    return { valid: false, reason: "Invalid file format. Only genuine PDF files (%PDF-) are allowed." };
  }
  return { valid: true };
}
