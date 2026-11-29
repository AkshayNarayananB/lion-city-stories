import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Accepts the new "publishable" key name or the legacy "anon" key name.
const anon = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && anon);

/** Stateless client for public reads (works inside "use cache"). */
export function publicClient(): SupabaseClient | null {
  if (!url || !anon) return null;
  return createClient(url, anon, { auth: { persistSession: false } });
}

/** Client authenticated as a specific user via their access token (server-side checks). */
export function tokenClient(accessToken: string): SupabaseClient | null {
  if (!url || !anon) return null;
  return createClient(url, anon, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

let browser: SupabaseClient | null = null;
/** Browser client with a persisted session (used by /admin). */
export function browserClient(): SupabaseClient | null {
  if (!url || !anon) return null;
  browser ??= createClient(url, anon);
  return browser;
}
