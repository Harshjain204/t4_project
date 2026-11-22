import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);
export const MEDIA_BUCKET = "media";

let browserClient: SupabaseClient | null = null;

/** Browser client (persists the admin session). Returns null in demo mode. */
export function getBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!browserClient) browserClient = createClient(url!, anonKey!);
  return browserClient;
}

/** Stateless server client using the public anon key. RLS decides what it can do. */
export function getServerClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  return createClient(url!, anonKey!, { auth: { persistSession: false } });
}
