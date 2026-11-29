import type { Kind } from "./types";

export const site = {
  name: "Akshay Narayanan",
  short: "Akshay",
  gameTitle: "LION CITY",
  gameSubtitle: "STORIES",
  tagline: "a computer engineer's open world",
  bio: "I build machine learning for physical things (cars, buildings, sensors), all the way from the sensor to deployment. Constrained RL, vision-language models that actually work in the dark, time-series deep learning, and the embedded C underneath all of it.",
  location: "Singapore",
  email: "narayanakshay11@gmail.com",
  github: "https://github.com/AkshayNarayananB",
  linkedin: "https://www.linkedin.com/in/akshay-narayanan-tech",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

/** How each content type shows up in the "game". Edit freely. */
export const sections: Record<
  Kind | "blog",
  { href: string; title: string; blurb: string; color: string; icon: string }
> = {
  research: {
    href: "/research",
    title: "Story Missions",
    blurb: "the main storyline. research, papers, the big brain stuff.",
    color: "var(--pink)",
    icon: "★",
  },
  project: {
    href: "/projects",
    title: "Side Hustles",
    blurb: "course mods, side projects and things I built because I couldn't stop myself.",
    color: "var(--teal)",
    icon: "⚙",
  },
  work: {
    href: "/work",
    title: "Jobs",
    blurb: "internships. real companies, real deadlines, real coffee.",
    color: "var(--gold)",
    icon: "$",
  },
  volunteering: {
    href: "/volunteering",
    title: "Community Service",
    blurb: "teaching, mentoring, giving back. (voluntarily, I promise.)",
    color: "var(--lime)",
    icon: "♥",
  },
  blog: {
    href: "/radio",
    title: "Radio",
    blurb: "blog posts. TECH FM for nerd stuff, VIBES FM for everything else.",
    color: "var(--violet)",
    icon: "◉",
  },
};
