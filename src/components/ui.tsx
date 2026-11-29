import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { sections } from "@/lib/site";
import type { Entry, Post, Stat } from "@/lib/types";

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-city">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
                {children}
              </a>
            );
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

/** Decorative "hype level" stars, like a wanted meter but wholesome. */
export function Stars({ n = 5, of = 5, className = "" }: { n?: number; of?: number; className?: string }) {
  return (
    <span className={`inline-flex gap-0.5 ${className}`} aria-label={`${n} of ${of} stars`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < n ? "text-gold drop-shadow-[2px_2px_0_#000]" : "text-line"}>
          ★
        </span>
      ))}
    </span>
  );
}

export function StatChips({ stats, accent = "var(--lime)", big = false }: { stats: Stat[]; accent?: string; big?: boolean }) {
  if (!stats.length) return null;
  return (
    <dl className={`grid gap-2.5 ${big ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2"}`}>
      {stats.map((s) => (
        <div key={s.label} className="hud px-3 py-2" style={{ borderColor: "#000" }}>
          <dd className={`display ${big ? "text-4xl" : "text-2xl"}`} style={{ color: accent }}>
            {s.value}
          </dd>
          <dt className="font-mono text-xs uppercase tracking-wider text-muted mt-1">{s.label}</dt>
        </div>
      ))}
    </dl>
  );
}

export function Tags({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <li key={t} className="font-mono text-xs px-2 py-0.5 bg-panel-2 text-muted border border-line">
          {t}
        </li>
      ))}
    </ul>
  );
}

export function SectionHeader({
  kicker,
  title,
  blurb,
  color,
}: {
  kicker: string;
  title: string;
  blurb: string;
  color: string;
}) {
  return (
    <header className="relative overflow-hidden border-b-2 border-line">
      <div
        className="absolute inset-0 opacity-25"
        style={{ background: `radial-gradient(ellipse at 20% 0%, ${color}, transparent 60%)` }}
      />
      <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-10">
        <p className="font-tag text-xl -rotate-2 inline-block" style={{ color }}>
          {kicker}
        </p>
        <h1 className="display title-stroke text-6xl md:text-8xl mt-1">{title}</h1>
        <p className="mt-4 max-w-2xl text-xl text-muted">{blurb}</p>
      </div>
    </header>
  );
}

export function EntryCard({ entry, index }: { entry: Entry; index?: number }) {
  const sec = sections[entry.kind];
  return (
    <Link
      href={`/m/${entry.slug}`}
      className="card group flex flex-col p-5 md:p-6 h-full"
      style={{ ["--accent" as string]: sec.color }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-xs uppercase tracking-widest" style={{ color: sec.color }}>
          {index !== undefined ? `mission ${String(index + 1).padStart(2, "0")}` : sec.title}
          {entry.period ? ` · ${entry.period}` : ""}
        </span>
        {entry.featured && <span className="text-gold text-sm" title="featured">★</span>}
      </div>
      <h3 className="display text-3xl mt-2 leading-tight group-hover:underline decoration-4 underline-offset-4" style={{ textDecorationColor: sec.color }}>
        {entry.title}
      </h3>
      {entry.org && <p className="text-muted mt-1 text-base">{entry.org}</p>}
      <p className="mt-3 text-[17px] leading-relaxed">{entry.summary}</p>
      {entry.stats.length > 0 && (
        <div className="mt-4">
          <StatChips stats={entry.stats.slice(0, 2)} accent={sec.color} />
        </div>
      )}
      <div className="mt-auto pt-4 flex items-center justify-between gap-3">
        <Tags tags={entry.tags.slice(0, 3)} />
        <span className="display text-sm whitespace-nowrap" style={{ color: sec.color }}>
          Start ▸
        </span>
      </div>
    </Link>
  );
}

export const stations = {
  tech: { name: "TECH FM", freq: "101.1", color: "var(--teal)" },
  life: { name: "VIBES FM", freq: "88.8", color: "var(--pink)" },
} as const;

export function formatDate(iso: string) {
  return new Date(iso + (iso.length === 10 ? "T00:00:00" : "")).toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function PostCard({ post }: { post: Post }) {
  const st = stations[post.category];
  return (
    <Link href={`/radio/${post.slug}`} className="card group flex flex-col p-5 h-full" style={{ ["--accent" as string]: st.color }}>
      <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest">
        <span className="px-1.5 py-0.5 text-night font-bold" style={{ background: st.color }}>
          {st.name} {st.freq}
        </span>
        <span className="text-muted">{formatDate(post.published_at)}</span>
      </div>
      <h3 className="mt-3 text-2xl font-bold leading-snug group-hover:underline underline-offset-4">{post.title}</h3>
      <p className="mt-2 text-muted text-[17px]">{post.excerpt}</p>
      <div className="mt-auto pt-4">
        <Tags tags={post.tags} />
      </div>
    </Link>
  );
}
