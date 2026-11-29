/**
 * Pushes src/lib/seed.ts into Supabase (upsert by slug, so it's safe to re-run).
 * Usage: npm run seed      (needs SUPABASE_SERVICE_ROLE_KEY in .env.local)
 */
import { createClient } from "@supabase/supabase-js";
import { seedEntries, seedPosts } from "../src/lib/seed";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

const strip = <T extends { id: string }>(row: T) => {
  const copy: Partial<T> = { ...row };
  delete copy.id;
  return copy;
};

async function main() {
  const e = await db.from("entries").upsert(seedEntries.map(strip), { onConflict: "slug" });
  if (e.error) throw e.error;
  console.log(`✓ ${seedEntries.length} entries`);
  const p = await db.from("posts").upsert(seedPosts.map(strip), { onConflict: "slug" });
  if (p.error) throw p.error;
  console.log(`✓ ${seedPosts.length} posts`);
  console.log("MISSION PASSED. Content is in Supabase.");
}
main().catch((err) => {
  console.error("✗", err.message ?? err);
  process.exit(1);
});
