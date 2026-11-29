import type { MetadataRoute } from "next";
import { getEntries, getPosts } from "@/lib/content";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [entries, posts] = await Promise.all([getEntries(), getPosts()]);
  const pages = ["", "/research", "/projects", "/work", "/volunteering", "/radio", "/stats", "/phone"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}` })),
    ...entries.map((e) => ({ url: `${site.url}/m/${e.slug}` })),
    ...posts.map((p) => ({ url: `${site.url}/radio/${p.slug}`, lastModified: p.published_at })),
  ];
}
