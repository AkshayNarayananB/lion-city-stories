"use server";

import { updateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/content";
import { tokenClient } from "@/lib/supabase";

/**
 * Called by /admin after a save. Verifies the caller is an admin
 * (via their Supabase access token + the admins table) and then
 * busts the content cache so the public site updates immediately.
 */
export async function refreshContent(accessToken: string): Promise<{ ok: boolean; error?: string }> {
  const db = tokenClient(accessToken);
  if (!db) return { ok: false, error: "Supabase not configured" };

  const { data: userData, error: userErr } = await db.auth.getUser(accessToken);
  if (userErr || !userData.user) return { ok: false, error: "Not signed in" };

  const { data: isAdmin, error } = await db.rpc("is_admin");
  if (error || !isAdmin) return { ok: false, error: "Not an admin" };

  updateTag(CONTENT_TAG);
  return { ok: true };
}
