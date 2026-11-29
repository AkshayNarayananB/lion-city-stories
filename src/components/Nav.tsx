"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/", label: "Map" },
  { href: "/research", label: "Story" },
  { href: "/projects", label: "Hustles" },
  { href: "/work", label: "Jobs" },
  { href: "/volunteering", label: "Service" },
  { href: "/radio", label: "Radio" },
  { href: "/stats", label: "Stats" },
  { href: "/phone", label: "Phone" },
];

export default function Nav() {
  const path = usePathname();
  // the menu remembers which page it was opened on, so navigating closes it
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;

  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-night/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="Home">
          <span className="display grid h-9 w-9 place-items-center bg-pink text-night text-lg border-2 border-black shadow-[3px_3px_0_#000] group-hover:rotate-[-6deg] transition-transform">
            AN
          </span>
          <span className="display text-xl leading-none tracking-wide">
            Lion City <span className="text-pink">Stories</span>
          </span>
        </Link>

        <ul className="hidden lg:flex items-center gap-1">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`display px-3 py-1.5 text-[15px] tracking-wider transition-colors ${
                  isActive(l.href) ? "bg-gold text-night" : "text-muted hover:text-ink hover:bg-panel-2"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <button
          className="lg:hidden display px-3 py-1.5 border-2 border-line text-sm"
          onClick={() => setOpenOn(open ? null : path)}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>

      {open && (
        <ul id="mobile-menu" className="lg:hidden border-t-2 border-line bg-panel px-4 py-3 grid grid-cols-2 gap-2">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`display block px-3 py-2.5 text-lg ${
                  isActive(l.href) ? "bg-gold text-night" : "bg-panel-2 text-ink"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
