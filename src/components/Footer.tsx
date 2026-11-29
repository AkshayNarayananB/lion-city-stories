import Link from "next/link";
import { site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-24 border-t-2 border-line bg-panel">
      <div className="mx-auto max-w-6xl px-4 py-10 grid gap-8 md:grid-cols-[1fr_auto] items-end">
        <div>
          <p className="display text-3xl">
            Thanks for <span className="sunset-text">playing</span>
          </p>
          <p className="mt-2 text-muted max-w-xl">
            Built by {site.name} in {site.location}. No real cities were harmed in the making of this website.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm">
          <li><a className="hover:text-teal" href={site.github} target="_blank" rel="noreferrer">github</a></li>
          <li><a className="hover:text-teal" href={site.linkedin} target="_blank" rel="noreferrer">linkedin</a></li>
          <li><a className="hover:text-teal" href={`mailto:${site.email}`}>email</a></li>
          <li><Link className="hover:text-teal" href="/admin">admin</Link></li>
        </ul>
      </div>
    </footer>
  );
}
