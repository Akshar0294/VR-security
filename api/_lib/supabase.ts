import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { hashPassword } from "./auth.js";

export const CERT_BUCKET = "vrsecurity-certs";
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

let cachedClient: SupabaseClient | null = null;
let bucketVerified = false;
let adminSeeded = false;
let seedInFlight: Promise<void> | null = null;

export function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required server environment variable: ${name}`);
  }
  return value;
}

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const url = getRequiredEnv("SUPABASE_URL");
  const serviceRoleKey = getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY");

  cachedClient = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  return cachedClient;
}

/**
 * Ensures the private storage bucket "vrsecurity-certs" exists
 * with PDF-only MIME restriction and 10 MB max file size.
 */
export async function ensureCertBucket(): Promise<void> {
  if (bucketVerified) return;

  const supabase = getSupabaseAdmin();
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  if (listError) {
    throw new Error(`Failed to list storage buckets: ${listError.message}`);
  }

  const exists = buckets?.some((b) => b.name === CERT_BUCKET);
  if (!exists) {
    const { error: createError } = await supabase.storage.createBucket(CERT_BUCKET, {
      public: false,
      fileSizeLimit: MAX_PDF_BYTES,
      allowedMimeTypes: ["application/pdf"],
    });
    if (createError && !createError.message.toLowerCase().includes("already exists")) {
      throw new Error(`Failed to create storage bucket "${CERT_BUCKET}": ${createError.message}`);
    }
  }

  bucketVerified = true;
}

/**
 * Seeds the initial admin user from env vars ONLY when admin_users is empty.
 * Cached in-memory with an in-flight promise lock so repeated logins skip extra DB round-trips.
 */
export async function ensureInitialAdminSeeded(): Promise<void> {
  if (adminSeeded) return;
  if (seedInFlight) return seedInFlight;

  seedInFlight = (async () => {
    const supabase = getSupabaseAdmin();
    const { count, error: countError } = await supabase
      .from("admin_users")
      .select("id", { count: "exact", head: true });

    if (countError) {
      throw new Error(`Failed to check admin_users table: ${countError.message}`);
    }

    if ((count ?? 0) > 0) {
      adminSeeded = true;
      return;
    }

    const seedUsername = (process.env.ADMIN_USERNAME || process.env.ADMIN_SEED_USERNAME)?.trim();
    const seedPassword = process.env.ADMIN_PASSWORD || process.env.ADMIN_SEED_PASSWORD;

    if (!seedUsername || !seedPassword) {
      throw new Error(
        "admin_users table is empty and ADMIN_USERNAME / ADMIN_PASSWORD are not set."
      );
    }

    const passwordHash = hashPassword(seedPassword);
    const { error: insertError } = await supabase.from("admin_users").insert({
      username: seedUsername,
      password_hash: passwordHash,
    });

    if (insertError) {
      throw new Error(`Failed to seed initial admin user: ${insertError.message}`);
    }

    adminSeeded = true;
  })().finally(() => {
    seedInFlight = null;
  });

  return seedInFlight;
}
