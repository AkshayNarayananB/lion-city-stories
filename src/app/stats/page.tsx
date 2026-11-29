import type { Metadata } from "next";
import Link from "next/link";
import { getEntries, getPosts } from "@/lib/content";
import { sections, site } from "@/lib/site";
import { SectionHeader, Stars } from "@/components/ui";

export const metadata: Metadata = { title: "Stats" };

const skills = [
  {
    name: "Machine learning",
    color: "var(--pink)",
    items: [
      "PyTorch", "TensorFlow", "RL (PPO, Lagrangian constrained RL)", "self-supervised learning", "PatchTST",
      "physics-informed losses", "vision-language models", "dynamic graph / hypergraph models", "Dask", "HPC (PBS)",
    ],
  },
  {
    name: "Systems & embedded",
    color: "var(--teal)",
    items: [
      "C", "C++", "Linux drivers (UART, I²C)", "AOSP / Android VHAL", "CAN / J1939", "UDS", "OpenCV",
      "OpenGL ES", "ROS 1/2", "STM32", "Raspberry Pi", "ESP32", "Verilog",
    ],
  },
  {
    name: "Languages & tools",
    color: "var(--gold)",
    items: ["Python", "Java", "C#", "MATLAB", "Bash", "Git", "React"],
  },
];

const coursework = [
  "Neural Networks & Deep Learning", "Signals & Transforms", "Computer Architecture", "Microprocessors",
  "Embedded Programming", "Sensors Interfacing", "Computer Networks",
];

export default async function StatsPage() {
  const [entries, posts] = await Promise.all([getEntries(), getPosts()]);
  const count = (k: string) => entries.filter((e) => e.kind === k).length;
  const wall = entries.filter((e) => e.stats.length > 0);

  const counters = [
    { label: "story missions", value: count("research"), href: "/research", color: sections.research.color },
    { label: "side hustles", value: count("project"), href: "/projects", color: sections.project.color },
    { label: "jobs done", value: count("work"), href: "/work", color: sections.work.color },
    { label: "radio broadcasts", value: posts.length, href: "/radio", color: sections.blog.color },
  ];

  return (
    <>
      <SectionHeader kicker="player profile" title="Stats" blurb="the numbers. all of them real, none of them made up." color="var(--lime)" />
      <div className="mx-auto max-w-6xl px-4 py-12 space-y-14">
        {/* Player card */}
        <section className="card p-6 md:p-8 grid gap-8 md:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted">player</p>
            <h2 className="display text-5xl mt-1">{site.name}</h2>
            <p className="mt-1 text-muted">📍 {site.location}</p>
            <div className="mt-4 text-3xl">
              <Stars n={5} />
            </div>
            <p className="mt-4 text-lg">{site.bio}</p>
          </div>
          <div className="space-y-4">
            <div className="hud p-4">
              <p className="font-mono text-xs uppercase tracking-widest text-muted">education</p>
              <p className="text-xl font-bold mt-1">Nanyang Technological University</p>
              <p className="text-muted">B.Eng. Computer Engineering · Second Major in Data Analytics</p>
              <p className="text-muted">Aug 2023 – May 2027 (exp.)</p>
              <div className="mt-3 flex items-end gap-3">
                <span className="display text-5xl text-lime">4.19</span>
                <span className="font-mono text-muted pb-1.5">/ 5.00 CGPA · Honours (Distinction)</span>
              </div>
            </div>
            <div className="hud p-4">
              <p className="font-mono text-xs uppercase tracking-widest text-muted mb-2">relevant coursework</p>
              <ul className="flex flex-wrap gap-1.5">
                {coursework.map((c) => (
                  <li key={c} className="text-sm px-2 py-0.5 bg-panel-2 border border-line">{c}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Counters */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {counters.map((c) => (
            <Link key={c.label} href={c.href} className="card p-5" style={{ ["--accent" as string]: c.color }}>
              <p className="display text-6xl" style={{ color: c.color }}>{c.value}</p>
              <p className="font-mono text-sm uppercase tracking-wider text-muted mt-1">{c.label}</p>
            </Link>
          ))}
        </section>

        {/* Results wall */}
        <section>
          <h2 className="display text-4xl mb-1">Results wall</h2>
          <p className="text-muted mb-6">every headline number from every mission, in one place.</p>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {wall.map((e) => {
              const color = sections[e.kind].color;
              return (
                <Link key={e.id} href={`/m/${e.slug}`} className="card p-4" style={{ ["--accent" as string]: color }}>
                  <p className="font-bold leading-snug">{e.title}</p>
                  <dl className="mt-3 space-y-1.5">
                    {e.stats.map((s) => (
                      <div key={s.label} className="flex items-baseline justify-between gap-3 border-b border-dashed border-line pb-1">
                        <dt className="text-muted text-sm">{s.label}</dt>
                        <dd className="display text-xl" style={{ color }}>{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Skills */}
        <section>
          <h2 className="display text-4xl mb-6">Skill tree</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {skills.map((g) => (
              <div key={g.name} className="hud p-5" style={{ borderTop: `4px solid ${g.color}` }}>
                <h3 className="display text-2xl" style={{ color: g.color }}>{g.name}</h3>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {g.items.map((s) => (
                    <li key={s} className="text-[15px] px-2 py-0.5 bg-panel-2 border border-line">{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
