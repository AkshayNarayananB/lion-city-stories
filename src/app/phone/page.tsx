import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Phone (contact)" };

const contacts = [
  { name: "Email", sub: site.email, href: `mailto:${site.email}`, color: "var(--pink)", icon: "✉" },
  { name: "LinkedIn", sub: "professional mode", href: site.linkedin, color: "var(--teal)", icon: "in" },
  { name: "GitHub", sub: "see the code", href: site.github, color: "var(--violet)", icon: "{}" },
];

export default function PhonePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 grid gap-12 md:grid-cols-[1fr_auto] items-center">
      <div>
        <p className="font-tag text-xl text-gold -rotate-2 inline-block">incoming call…</p>
        <h1 className="display title-stroke text-6xl md:text-8xl mt-1">Hit my line</h1>
        <p className="mt-5 text-xl max-w-xl text-muted">
          Research collabs, internships, full-time roles, or you just want to talk about constrained RL at 2am. All
          valid. Email is the fastest way to reach me.
        </p>
        <p className="mt-6 text-lg">
          Currently: final-year at NTU, open to <strong className="text-lime">research &amp; ML / embedded roles</strong>.
        </p>
      </div>

      {/* The phone */}
      <div className="mx-auto w-[290px] rounded-[2.5rem] border-[10px] border-black bg-gradient-to-b from-[#2a1650] to-[#0c0614] p-4 shadow-[10px_10px_0_#000]">
        <div className="mx-auto mb-4 h-5 w-24 rounded-full bg-black" />
        <div className="flex justify-between font-mono text-xs text-muted px-1">
          <span>LC-MOBILE</span>
          <span>▮▮▮▯ 87%</span>
        </div>
        <p className="display text-center text-5xl mt-6">23:59</p>
        <p className="text-center text-muted text-sm">contacts</p>
        <ul className="mt-6 space-y-3">
          {contacts.map((c) => (
            <li key={c.name}>
              <a
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="flex items-center gap-3 rounded-xl bg-white/5 hover:bg-white/10 p-3 transition-colors"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full font-bold text-night" style={{ background: c.color }}>
                  {c.icon}
                </span>
                <span className="min-w-0">
                  <span className="block font-bold">{c.name}</span>
                  <span className="block text-xs text-muted truncate">{c.sub}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="mx-auto mt-6 h-1.5 w-28 rounded-full bg-white/40" />
      </div>
    </div>
  );
}
