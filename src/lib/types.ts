export type Kind = "research" | "project" | "work" | "volunteering";

export type Stat = { label: string; value: string };
export type LinkItem = { label: string; url: string };

export type Entry = {
  id: string;
  kind: Kind;
  slug: string;
  title: string;
  /** Company, lab, course code, etc. */
  org: string | null;
  /** Your role / position */
  role: string | null;
  /** Free text like "Aug 2026 – Present" */
  period: string | null;
  /** One or two plain sentences. Shown on cards. */
  summary: string;
  /** Full write-up in Markdown. */
  body: string;
  tags: string[];
  /** Headline results, shown as big HUD chips. */
  stats: Stat[];
  links: LinkItem[];
  featured: boolean;
  sort_order: number;
  published: boolean;
};

export type PostCategory = "tech" | "life";

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: PostCategory;
  tags: string[];
  cover_url: string | null;
  published: boolean;
  published_at: string; // ISO date
};
