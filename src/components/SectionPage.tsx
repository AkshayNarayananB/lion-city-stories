import Link from "next/link";
import { getEntries } from "@/lib/content";
import { sections } from "@/lib/site";
import type { Kind } from "@/lib/types";
import { EntryCard, SectionHeader, StatChips, Tags } from "./ui";

const kickers: Record<Kind, string> = {
  research: "main storyline",
  project: "optional but fun",
  work: "clocking in",
  volunteering: "giving back",
};

export default async function SectionPage({ kind, layout = "grid" }: { kind: Kind; layout?: "grid" | "timeline" }) {
  const sec = sections[kind];
  const entries = await getEntries(kind);

  return (
    <>
      <SectionHeader kicker={kickers[kind]} title={sec.title} blurb={sec.blurb} color={sec.color} />
      <div className="mx-auto max-w-6xl px-4 py-12">
        {entries.length === 0 && (
          <p className="hud p-6 text-muted">Nothing here yet. Mission loading… 🛠️</p>
        )}

        {layout === "grid" ? (
          <div className="grid gap-6 md:grid-cols-2">
            {entries.map((e, i) => (
              <EntryCard key={e.id} entry={e} index={i} />
            ))}
          </div>
        ) : (
          <ol className="relative border-l-4 ml-3 space-y-10" style={{ borderColor: sec.color }}>
            {entries.map((e) => (
              <li key={e.id} className="relative pl-8">
                <span
                  className="absolute -left-[14px] top-2 h-6 w-6 border-4 border-night rotate-45"
                  style={{ background: sec.color }}
                />
                <p className="font-mono text-sm uppercase tracking-widest" style={{ color: sec.color }}>
                  {e.period}
                </p>
                <Link href={`/m/${e.slug}`} className="group block">
                  <h2 className="display text-3xl md:text-4xl mt-1 group-hover:underline underline-offset-4 decoration-4">
                    {e.title}
                  </h2>
                </Link>
                {e.org && <p className="text-lg text-muted">{e.org}</p>}
                <p className="mt-3 max-w-3xl text-lg">{e.summary}</p>
                {e.stats.length > 0 && (
                  <div className="mt-4 max-w-3xl">
                    <StatChips stats={e.stats} accent={sec.color} big />
                  </div>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <Tags tags={e.tags} />
                  <Link href={`/m/${e.slug}`} className="display text-sm" style={{ color: sec.color }}>
                    Full briefing ▸
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
