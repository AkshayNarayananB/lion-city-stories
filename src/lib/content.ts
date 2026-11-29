import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "./supabase";
import { seedEntries, seedPosts } from "./seed";
import type { Entry, Kind, Post } from "./types";

export const CONTENT_TAG = "content";

const byOrder = (a: Entry, b: Entry) => a.sort_order - b.sort_order;
const byDate = (a: Post, b: Post) => b.published_at.localeCompare(a.published_at);

async function allEntries(): Promise<Entry[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return seedEntries.filter((e) => e.published).sort(byOrder);
  const { data, error } = await db
    .from("entries")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("[content] entries query failed, using seed:", error.message);
    return seedEntries.filter((e) => e.published).sort(byOrder);
  }
  return (data as Entry[]) ?? [];
}

async function allPosts(): Promise<Post[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("hours");
  const db = publicClient();
  if (!db) return seedPosts.filter((p) => p.published).sort(byDate);
  const { data, error } = await db
    .from("posts")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });
  if (error) {
    console.error("[content] posts query failed, using seed:", error.message);
    return seedPosts.filter((p) => p.published).sort(byDate);
  }
  return (data as Post[]) ?? [];
}

export async function getEntries(kind?: Kind) {
  const all = await allEntries();
  return kind ? all.filter((e) => e.kind === kind) : all;
}

export async function getEntry(slug: string) {
  return (await allEntries()).find((e) => e.slug === slug) ?? null;
}

export async function getFeatured() {
  return (await allEntries()).filter((e) => e.featured);
}

export async function getPosts(category?: Post["category"]) {
  const all = await allPosts();
  return category ? all.filter((p) => p.category === category) : all;
}

export async function getPost(slug: string) {
  return (await allPosts()).find((p) => p.slug === slug) ?? null;
}
