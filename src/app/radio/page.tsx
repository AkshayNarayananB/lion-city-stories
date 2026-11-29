import type { Metadata } from "next";
import { getPosts } from "@/lib/content";
import { sections } from "@/lib/site";
import { PostCard, SectionHeader, stations } from "@/components/ui";
import type { Post } from "@/lib/types";

export const metadata: Metadata = { title: "Radio (blog)" };

export default async function RadioPage() {
  const posts = await getPosts();
  const sec = sections.blog;
  const groups: Post["category"][] = ["tech", "life"];

  return (
    <>
      <SectionHeader kicker="now playing" title={sec.title} blurb={sec.blurb} color={sec.color} />
      <div className="mx-auto max-w-6xl px-4 py-12 space-y-16">
        {groups.map((cat) => {
          const st = stations[cat];
          const list = posts.filter((p) => p.category === cat);
          return (
            <section key={cat} aria-labelledby={`st-${cat}`}>
              <div className="flex items-end gap-4 mb-6 flex-wrap">
                <h2 id={`st-${cat}`} className="display text-5xl" style={{ color: st.color }}>
                  {st.name}
                </h2>
                <span className="font-mono text-muted pb-1.5">
                  {st.freq} MHz · {cat === "tech" ? "technical deep dives" : "life, opinions, everything else"}
                </span>
              </div>
              {list.length === 0 ? (
                <p className="hud p-5 text-muted">static… nothing on this station yet 📻</p>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {list.map((p) => (
                    <PostCard key={p.id} post={p} />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
