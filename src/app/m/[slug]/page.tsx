import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getEntries, getEntry } from "@/lib/content";
import { sections } from "@/lib/site";
import { Markdown, StatChips, Tags } from "@/components/ui";

export async function generateStaticParams() {
  const entries = await getEntries();
  return entries.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/m/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = await getEntry(slug);
  return e ? { title: e.title, description: e.summary } : {};
}

export default async function MissionPage({ params }: PageProps<"/m/[slug]">) {
  const { slug } = await params;
  const entry = await getEntry(slug);
  if (!entry) notFound();
  const sec = sections[entry.kind];

  const siblings = (await getEntries(entry.kind)).filter((e) => e.slug !== entry.slug).slice(0, 3);

  return (
    <article>
      <header className="relative overflow-hidden border-b-2 border-line">
        <div
          className="absolute inset-0 opacity-30"
          style={{ background: `radial-gradient(ellipse at 80% 0%, ${sec.color}, transparent 55%)` }}
        />
        <div className="relative mx-auto max-w-4xl px-4 pt-10 pb-10">
          <Link href={sec.href} className="font-mono text-sm uppercase tracking-widest hover:underline" style={{ color: sec.color }}>
            ◂ {sec.title}
          </Link>
          <p className="font-tag text-lg mt-6 -rotate-1 text-gold">mission briefing</p>
          <h1 className="display title-stroke text-5xl md:text-7xl mt-1">{entry.title}</h1>
          <dl className="mt-5 grid gap-x-8 gap-y-1 sm:grid-cols-[auto_1fr] text-lg">
            {entry.org && (
              <>
                <dt className="font-mono text-sm uppercase text-muted pt-1">where</dt>
                <dd>{entry.org}</dd>
              </>
            )}
            {entry.role && (
              <>
                <dt className="font-mono text-sm uppercase text-muted pt-1">role</dt>
                <dd>{entry.role}</dd>
              </>
            )}
            {entry.period && (
              <>
                <dt className="font-mono text-sm uppercase text-muted pt-1">when</dt>
                <dd>{entry.period}</dd>
              </>
            )}
          </dl>
          <p className="mt-6 text-xl leading-relaxed max-w-3xl">{entry.summary}</p>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-10">
        {entry.stats.length > 0 && (
          <section aria-label="Results" className="mb-10">
            <h2 className="display text-xl text-muted mb-3">Results unlocked</h2>
            <StatChips stats={entry.stats} accent={sec.color} big />
          </section>
        )}

        <Markdown>{entry.body}</Markdown>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Tags tags={entry.tags} />
        </div>

        {entry.links.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {entry.links.map((l) => (
              <a
                key={l.url}
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="btn px-4 py-2 text-night"
                style={{ background: sec.color }}
              >
                {l.label} ↗
              </a>
            ))}
          </div>
        )}

        <div className="mt-14 hud p-5 text-center pop-in">
          <p className="display text-4xl md:text-5xl text-gold title-stroke">Mission passed!</p>
          <p className="font-mono text-lime mt-1">+ RESPECT</p>
        </div>

        {siblings.length > 0 && (
          <section className="mt-14">
            <h2 className="display text-2xl mb-4">More {sec.title.toLowerCase()}</h2>
            <ul className="grid gap-3">
              {siblings.map((s) => (
                <li key={s.id}>
                  <Link href={`/m/${s.slug}`} className="card block px-5 py-4" style={{ ["--accent" as string]: sec.color }}>
                    <span className="font-bold text-lg">{s.title}</span>
                    <span className="text-muted"> · {s.period}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
