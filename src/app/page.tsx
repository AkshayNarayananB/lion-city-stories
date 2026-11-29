import Link from "next/link";
import HomeHero from "@/components/city/HomeHero";
import { getEntries, getFeatured, getPosts } from "@/lib/content";
import { sections, site } from "@/lib/site";
import { EntryCard, PostCard } from "@/components/ui";

const headlines = [
  "LOCAL ENGINEER PROVES PEAK-POWER SPEC WAS PHYSICALLY IMPOSSIBLE, REDESIGNS IT",
  "VLM CONFIDENCE IN THE DARK? LITERALLY A COIN FLIP (AUROC 0.51)",
  "DENOISER WINS 26 OF 27 SETTINGS, NOBODY SURPRISED",
  "BOSCH THERMAL MODEL ERROR DOWN 18% AFTER THERMODYNAMICS GETS INVOLVED",
  "BLACK-BOX FIRMWARE SURVIVES FAULT-INJECTION FUZZING WITH ZERO CORRUPTED EVENTS",
  "MENTORED TEAM PLACES 2ND RUNNER-UP, MENTOR ACTS COMPLETELY NORMAL ABOUT IT",
];

export default async function Home() {
  const [featured, entries, posts] = await Promise.all([getFeatured(), getEntries(), getPosts()]);
  const count = (k: string) => entries.filter((e) => e.kind === k).length;
  const menu = [
    { ...sections.research, n: count("research") },
    { ...sections.project, n: count("project") },
    { ...sections.work, n: count("work") },
    { ...sections.volunteering, n: count("volunteering") },
    { ...sections.blog, n: posts.length },
  ];

  return (
    <>
      <HomeHero name={site.name} tagline={site.tagline} />

      {/* News ticker */}
      <div className="border-y-2 border-black bg-gold text-night overflow-hidden" aria-label="headlines">
        <div className="flex w-max marquee">
          {[0, 1].map((k) => (
            <ul key={k} className="flex shrink-0" aria-hidden={k === 1}>
              {headlines.map((h) => (
                <li key={h} className="display whitespace-nowrap px-6 py-2 text-lg">
                  <span className="text-pink mr-3">●</span>
                  {h}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* Intro */}
      <section id="menu" className="mx-auto max-w-6xl px-4 pt-16 scroll-mt-16">
        <div className="grid gap-8 md:grid-cols-[1.3fr_1fr] items-center">
          <div>
            <p className="font-tag text-pink text-xl -rotate-2 inline-block">yo, I&apos;m {site.short} 👋</p>
            <h2 className="display text-5xl md:text-7xl mt-2">
              I make ML work on <span className="sunset-text">real hardware</span>
            </h2>
            <p className="mt-5 text-xl leading-relaxed text-ink/90 max-w-2xl">{site.bio}</p>
            <p className="mt-4 text-lg text-muted">
              Computer Engineering @ NTU (Data Analytics second major) · Singapore · ex-Bosch, ex-Sasken
            </p>
          </div>
          <div className="card p-6 rotate-1">
            <p className="font-mono text-xs uppercase tracking-widest text-muted">current objective</p>
            <ul className="mt-3 space-y-3 text-lg">
              <li>▸ Writing <b>Photons or FLOPs?</b> for IEEE RA-L</li>
              <li>▸ FYP: constrained RL for vehicle-to-building peak shaving</li>
              <li>▸ Black-box firmware → STM32 bring-up</li>
            </ul>
            <Link href="/phone" className="btn mt-5 inline-block bg-lime text-night px-4 py-2">
              Open to roles · hit my line
            </Link>
          </div>
        </div>
      </section>

      {/* Mission select */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <h2 className="display text-4xl md:text-5xl">Mission select</h2>
        <p className="text-muted text-lg mt-1">pick a lane. everything is readable, no driving required.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {menu.map((m) => (
            <Link key={m.href} href={m.href} className="card p-5 flex flex-col" style={{ ["--accent" as string]: m.color }}>
              <span className="text-4xl" style={{ color: m.color }} aria-hidden>
                {m.icon}
              </span>
              <span className="display text-2xl mt-3">{m.title}</span>
              <span className="text-muted text-[15px] mt-1 leading-snug">{m.blurb}</span>
              <span className="mt-auto pt-4 font-mono text-sm" style={{ color: m.color }}>
                {m.n} {m.n === 1 ? "entry" : "entries"} ▸
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-4 pt-20">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h2 className="display text-4xl md:text-5xl">Greatest hits</h2>
            <p className="text-muted text-lg mt-1">the stuff I&apos;d show you first.</p>
          </div>
          <Link href="/stats" className="display text-lime">All results ▸</Link>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {featured.map((e) => (
            <EntryCard key={e.id} entry={e} />
          ))}
        </div>
      </section>

      {/* Radio */}
      {posts.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-20">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h2 className="display text-4xl md:text-5xl">On the radio</h2>
              <p className="text-muted text-lg mt-1">latest posts, technical and not.</p>
            </div>
            <Link href="/radio" className="display text-violet">All posts ▸</Link>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 3).map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
