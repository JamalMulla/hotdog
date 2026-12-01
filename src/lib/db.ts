import { createClient } from "@supabase/supabase-js";
import { env } from "@/config/env";

export const IMAGES_BUCKET = "images";

// Server-only: the secret key bypasses row-level security, which blocks all public access.
export function db() {
  return createClient(env.supabaseUrl, env.supabaseSecretKey, { auth: { persistSession: false } });
}
