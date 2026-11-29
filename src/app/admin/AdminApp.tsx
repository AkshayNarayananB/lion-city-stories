"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { browserClient, supabaseConfigured } from "@/lib/supabase";
import { refreshContent } from "@/app/actions";
import { Markdown } from "@/components/ui";
import { sections } from "@/lib/site";
import type { Entry, Kind, LinkItem, Post, Stat } from "@/lib/types";

const KINDS: Kind[] = ["research", "project", "work", "volunteering"];

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

const input = "w-full bg-night border-2 border-line px-3 py-2 text-base focus:border-teal outline-none";
const label = "block font-mono text-xs uppercase tracking-widest text-muted mb-1";

type Draft<T> = Omit<T, "id"> & { id?: string };

const blankEntry = (kind: Kind): Draft<Entry> => ({
  kind, slug: "", title: "", org: "", role: "", period: "", summary: "", body: "",
  tags: [], stats: [], links: [], featured: false, sort_order: 100, published: true,
});

const blankPost = (): Draft<Post> => ({
  slug: "", title: "", excerpt: "", body: "", category: "tech", tags: [], cover_url: null,
  published: false, published_at: new Date().toISOString().slice(0, 10),
});

/* ───────────────────────── root */

export default function AdminApp() {
  const db = useMemo(() => browserClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!db) return;
    db.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = db.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [db]);

  if (!supabaseConfigured || !db) return <NotConfigured />;
  if (!ready) return <Shell><p className="text-muted">loading…</p></Shell>;
  if (!session) return <SignIn />;
  return <Dashboard session={session} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-6xl px-4 py-10">{children}</div>;
}

function NotConfigured() {
  return (
    <Shell>
      <h1 className="display text-5xl">Admin garage 🔧</h1>
      <div className="card p-6 mt-6 max-w-2xl space-y-3 text-lg">
        <p>
          Supabase isn&apos;t connected yet, so the site is running on the local seed content in{" "}
          <code className="font-mono text-teal">src/lib/seed.ts</code>.
        </p>
        <p>To unlock the editor:</p>
        <ol className="list-decimal pl-6 space-y-1">
          <li>Create a Supabase project and run <code className="font-mono text-teal">supabase/schema.sql</code>.</li>
          <li>Copy <code className="font-mono text-teal">.env.example</code> to <code className="font-mono text-teal">.env.local</code> and fill in the keys.</li>
          <li>Run <code className="font-mono text-teal">npm run seed</code> to load your current content.</li>
          <li>Restart <code className="font-mono text-teal">npm run dev</code>.</li>
        </ol>
        <p className="text-muted">Full steps are in README.md.</p>
      </div>
    </Shell>
  );
}

function SignIn() {
  const db = browserClient()!;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Shell>
      <form
        className="card p-6 max-w-md mx-auto mt-10 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          const { error } = await db.auth.signInWithPassword({ email, password });
          if (error) setErr(error.message);
          setBusy(false);
        }}
      >
        <h1 className="display text-4xl">Admin sign-in</h1>
        <p className="text-muted">owner only. everyone else: nice try 😌</p>
        <div>
          <label className={label} htmlFor="email">email</label>
          <input id="email" className={input} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label className={label} htmlFor="pw">password</label>
          <input id="pw" className={input} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {err && <p className="text-pink">{err}</p>}
        <button className="btn bg-pink text-night px-5 py-2 text-xl" disabled={busy}>
          {busy ? "…" : "Enter"}
        </button>
      </form>
    </Shell>
  );
}

/* ───────────────────────── dashboard */

function Dashboard({ session }: { session: Session }) {
  const db = browserClient()!;
  const [tab, setTab] = useState<"entries" | "posts">("entries");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [editEntry, setEditEntry] = useState<Draft<Entry> | null>(null);
  const [editPost, setEditPost] = useState<Draft<Post> | null>(null);
  const [toast, setToast] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const load = useCallback(async () => {
    const [e, p, a] = await Promise.all([
      db.from("entries").select("*").order("kind").order("sort_order"),
      db.from("posts").select("*").order("published_at", { ascending: false }),
      db.rpc("is_admin"),
    ]);
    if (e.data) setEntries(e.data as Entry[]);
    if (p.data) setPosts(p.data as Post[]);
    setIsAdmin(Boolean(a.data));
  }, [db]);

  useEffect(() => {
    // initial fetch; setState happens after the network round-trip, not synchronously
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const afterWrite = async (msg: string) => {
    const res = await refreshContent(session.access_token);
    flash(res.ok ? msg : `${msg} (cache refresh failed: ${res.error})`);
    await load();
  };

  if (editEntry)
    return (
      <EntryEditor
        draft={editEntry}
        onCancel={() => setEditEntry(null)}
        onSaved={async () => {
          setEditEntry(null);
          await afterWrite("MISSION SAVED ✓");
        }}
      />
    );
  if (editPost)
    return (
      <PostEditor
        draft={editPost}
        onCancel={() => setEditPost(null)}
        onSaved={async () => {
          setEditPost(null);
          await afterWrite("BROADCAST SAVED ✓");
        }}
      />
    );

  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="display text-5xl">Admin garage 🔧</h1>
          <p className="text-muted font-mono text-sm mt-1">signed in as {session.user.email}</p>
        </div>
        <button className="btn bg-ink text-night px-4 py-1.5" onClick={() => db.auth.signOut()}>
          Sign out
        </button>
      </div>

      {isAdmin === false && (
        <p className="hud mt-6 p-4 border-pink text-pink">
          You&apos;re signed in but not in the <code>admins</code> table, so saves will be rejected. See README → &quot;make yourself admin&quot;.
        </p>
      )}

      <div className="mt-8 flex gap-2">
        {(["entries", "posts"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`display px-4 py-2 text-lg ${tab === t ? "bg-gold text-night" : "bg-panel-2 text-muted"}`}
          >
            {t === "entries" ? `Missions (${entries.length})` : `Radio posts (${posts.length})`}
          </button>
        ))}
      </div>

      {tab === "entries" ? (
        <div className="mt-6 space-y-10">
          {KINDS.map((k) => {
            const list = entries.filter((e) => e.kind === k);
            return (
              <section key={k}>
                <div className="flex items-center justify-between">
                  <h2 className="display text-3xl" style={{ color: sections[k].color }}>
                    {sections[k].title} <span className="text-muted text-lg font-mono">({k})</span>
                  </h2>
                  <button className="btn bg-teal text-night px-3 py-1" onClick={() => setEditEntry(blankEntry(k))}>
                    + New
                  </button>
                </div>
                <ul className="mt-3 divide-y-2 divide-line border-2 border-line">
                  {list.map((e) => (
                    <li key={e.id} className="flex items-center gap-3 px-4 py-3 bg-panel hover:bg-panel-2">
                      <span className="font-mono text-xs text-muted w-8">{e.sort_order}</span>
                      <button className="flex-1 text-left font-bold hover:underline" onClick={() => setEditEntry(e)}>
                        {e.title}
                      </button>
                      {e.featured && <span className="text-gold">★</span>}
                      {!e.published && <span className="font-mono text-xs px-1.5 bg-line">draft</span>}
                      <span className="text-muted text-sm hidden sm:inline">{e.period}</span>
                    </li>
                  ))}
                  {list.length === 0 && <li className="px-4 py-3 text-muted bg-panel">empty</li>}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex justify-end">
            <button className="btn bg-violet text-night px-3 py-1" onClick={() => setEditPost(blankPost())}>
              + New post
            </button>
          </div>
          <ul className="mt-3 divide-y-2 divide-line border-2 border-line">
            {posts.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3 bg-panel hover:bg-panel-2">
                <span className="font-mono text-xs text-muted">{p.published_at}</span>
                <span className="font-mono text-xs px-1.5 text-night" style={{ background: p.category === "tech" ? "var(--teal)" : "var(--pink)" }}>
                  {p.category === "tech" ? "TECH" : "VIBES"}
                </span>
                <button className="flex-1 text-left font-bold hover:underline" onClick={() => setEditPost(p)}>
                  {p.title}
                </button>
                {!p.published && <span className="font-mono text-xs px-1.5 bg-line">draft</span>}
              </li>
            ))}
            {posts.length === 0 && <li className="px-4 py-3 text-muted bg-panel">no posts yet</li>}
          </ul>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pop-in hud px-6 py-3 border-black shadow-[5px_5px_0_#000]">
          <span className="display text-2xl text-lime">{toast}</span>
        </div>
      )}
    </Shell>
  );
}

/* ───────────────────────── shared editor bits */

function MarkdownField({ value, onChange, rows = 18 }: { value: string; onChange: (v: string) => void; rows?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(false);

  const insert = (text: string) => {
    const el = ref.current;
    if (!el) return onChange(value + text);
    const { selectionStart: s, selectionEnd: e } = el;
    onChange(value.slice(0, s) + text + value.slice(e));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className={label}>body (markdown)</span>
        <div className="flex gap-2">
          <ImageUpload
            onUploading={setUploading}
            onUploaded={(url) => insert(`\n![describe this image](${url})\n`)}
            label={uploading ? "uploading…" : "+ image"}
          />
          <button type="button" className="font-mono text-xs px-2 py-1 bg-panel-2 border border-line lg:hidden" onClick={() => setPreview((p) => !p)}>
            {preview ? "edit" : "preview"}
          </button>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <textarea
          ref={ref}
          className={`${input} font-mono text-sm leading-relaxed ${preview ? "hidden lg:block" : ""}`}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={"## heading\n\nwrite like you talk. **bold**, - lists, [links](https://…)"}
        />
        <div className={`border-2 border-dashed border-line p-4 overflow-auto max-h-[70vh] ${preview ? "" : "hidden lg:block"}`}>
          {value ? <Markdown>{value}</Markdown> : <p className="text-muted">preview shows up here</p>}
        </div>
      </div>
    </div>
  );
}

function ImageUpload({ onUploaded, onUploading, label: text }: { onUploaded: (url: string) => void; onUploading?: (b: boolean) => void; label: string }) {
  const db = browserClient()!;
  return (
    <label className="font-mono text-xs px-2 py-1 bg-panel-2 border border-line cursor-pointer hover:border-teal">
      {text}
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          onUploading?.(true);
          const path = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}.${file.name.split(".").pop()}`;
          const { error } = await db.storage.from("media").upload(path, file, { cacheControl: "31536000" });
          onUploading?.(false);
          if (error) return alert(error.message);
          onUploaded(db.storage.from("media").getPublicUrl(path).data.publicUrl);
          e.target.value = "";
        }}
      />
    </label>
  );
}

function PairList<T extends Stat | LinkItem>({
  title,
  items,
  keys,
  onChange,
  hint,
}: {
  title: string;
  items: T[];
  keys: [keyof T & string, keyof T & string];
  onChange: (v: T[]) => void;
  hint: string;
}) {
  return (
    <div>
      <span className={label}>{title}</span>
      <p className="text-sm text-muted mb-2">{hint}</p>
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className="flex gap-2">
            {keys.map((k) => (
              <input
                key={k}
                className={input}
                placeholder={k}
                value={String(it[k] ?? "")}
                onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))}
              />
            ))}
            <button type="button" className="px-3 bg-panel-2 border-2 border-line hover:border-pink" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="remove">
              ✕
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="mt-2 font-mono text-sm px-3 py-1 bg-panel-2 border border-line hover:border-teal"
        onClick={() => onChange([...items, { [keys[0]]: "", [keys[1]]: "" } as T])}
      >
        + add
      </button>
    </div>
  );
}

function EditorFrame({
  title,
  children,
  onCancel,
  onSave,
  onDelete,
  busy,
  err,
}: {
  title: string;
  children: React.ReactNode;
  onCancel: () => void;
  onSave: () => void;
  onDelete?: () => void;
  busy: boolean;
  err: string;
}) {
  return (
    <Shell>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave();
        }}
        className="space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 sticky top-[58px] z-10 bg-night/95 py-3 border-b-2 border-line">
          <h1 className="display text-3xl">{title}</h1>
          <div className="flex gap-2">
            {onDelete && (
              <button type="button" className="btn bg-night text-pink border-pink px-4 py-1.5" onClick={onDelete} disabled={busy}>
                Delete
              </button>
            )}
            <button type="button" className="btn bg-ink text-night px-4 py-1.5" onClick={onCancel}>
              Cancel
            </button>
            <button className="btn bg-lime text-night px-5 py-1.5" disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
        {err && <p className="hud p-3 text-pink">{err}</p>}
        {children}
      </form>
    </Shell>
  );
}

/* ───────────────────────── entry editor */

function EntryEditor({ draft, onCancel, onSaved }: { draft: Draft<Entry>; onCancel: () => void; onSaved: () => void }) {
  const db = browserClient()!;
  const [d, setD] = useState(draft);
  const [tags, setTags] = useState(draft.tags.join(", "));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = <K extends keyof Entry>(k: K, v: Entry[K]) => setD((x) => ({ ...x, [k]: v }));

  const save = async () => {
    setBusy(true);
    setErr("");
    const row = {
      ...d,
      slug: d.slug || slugify(d.title),
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      stats: d.stats.filter((s) => s.label && s.value),
      links: d.links.filter((l) => l.label && l.url),
      org: d.org || null,
      role: d.role || null,
      period: d.period || null,
    };
    const { error } = d.id ? await db.from("entries").update(row).eq("id", d.id) : await db.from("entries").insert(row);
    setBusy(false);
    if (error) return setErr(error.message);
    onSaved();
  };

  const remove = async () => {
    if (!d.id || !confirm(`Delete "${d.title}" for good?`)) return;
    setBusy(true);
    const { error } = await db.from("entries").delete().eq("id", d.id);
    setBusy(false);
    if (error) return setErr(error.message);
    onSaved();
  };

  return (
    <EditorFrame title={d.id ? "Edit mission" : "New mission"} onCancel={onCancel} onSave={save} onDelete={d.id ? remove : undefined} busy={busy} err={err}>
      <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <label className={label}>title</label>
          <input className={input} value={d.title} onChange={(e) => set("title", e.target.value)} required />
        </div>
        <div>
          <label className={label}>type</label>
          <select className={input} value={d.kind} onChange={(e) => set("kind", e.target.value as Kind)}>
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {sections[k].title} ({k})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label}>slug (url)</label>
          <input className={input} value={d.slug} placeholder={slugify(d.title) || "auto"} onChange={(e) => set("slug", slugify(e.target.value))} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className={label}>org / course / company</label>
          <input className={input} value={d.org ?? ""} onChange={(e) => set("org", e.target.value)} placeholder="SC2079 · NTU" />
        </div>
        <div>
          <label className={label}>your role</label>
          <input className={input} value={d.role ?? ""} onChange={(e) => set("role", e.target.value)} placeholder="Lead, solo, intern…" />
        </div>
        <div>
          <label className={label}>period</label>
          <input className={input} value={d.period ?? ""} onChange={(e) => set("period", e.target.value)} placeholder="Jan – Jul 2026" />
        </div>
      </div>
      <div>
        <label className={label}>summary (1–2 sentences, shown on cards)</label>
        <textarea className={input} rows={2} value={d.summary} onChange={(e) => set("summary", e.target.value)} required />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <PairList<Stat>
          title="results / stats"
          hint="headline numbers. shown as big HUD chips. e.g. value “26/27”, label “AUROC wins”."
          items={d.stats}
          keys={["value", "label"]}
          onChange={(v) => set("stats", v)}
        />
        <PairList<LinkItem>
          title="links"
          hint="paper, code, demo, slides…"
          items={d.links}
          keys={["label", "url"]}
          onChange={(v) => set("links", v)}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-[2fr_auto_auto_auto] items-end">
        <div>
          <label className={label}>tags (comma separated)</label>
          <input className={input} value={tags} onChange={(e) => setTags(e.target.value)} placeholder="PyTorch, RL, embedded" />
        </div>
        <div>
          <label className={label}>order</label>
          <input className={`${input} w-24`} type="number" value={d.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} />
        </div>
        <label className="flex items-center gap-2 py-2">
          <input type="checkbox" checked={d.featured} onChange={(e) => set("featured", e.target.checked)} className="h-5 w-5 accent-[var(--gold)]" />
          featured ★
        </label>
        <label className="flex items-center gap-2 py-2">
          <input type="checkbox" checked={d.published} onChange={(e) => set("published", e.target.checked)} className="h-5 w-5 accent-[var(--lime)]" />
          published
        </label>
      </div>
      <MarkdownField value={d.body} onChange={(v) => set("body", v)} />
    </EditorFrame>
  );
}

/* ───────────────────────── post editor */

function PostEditor({ draft, onCancel, onSaved }: { draft: Draft<Post>; onCancel: () => void; onSaved: () => void }) {
  const db = browserClient()!;
  const [d, setD] = useState(draft);
  const [tags, setTags] = useState(draft.tags.join(", "));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = <K extends keyof Post>(k: K, v: Post[K]) => setD((x) => ({ ...x, [k]: v }));

  const save = async () => {
    setBusy(true);
    setErr("");
    const row = {
      ...d,
      slug: d.slug || slugify(d.title),
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      cover_url: d.cover_url || null,
    };
    const { error } = d.id ? await db.from("posts").update(row).eq("id", d.id) : await db.from("posts").insert(row);
    setBusy(false);
    if (error) return setErr(error.message);
    onSaved();
  };

  const remove = async () => {
    if (!d.id || !confirm(`Delete "${d.title}" for good?`)) return;
    setBusy(true);
    const { error } = await db.from("posts").delete().eq("id", d.id);
    setBusy(false);
    if (error) return setErr(error.message);
    onSaved();
  };

  return (
    <EditorFrame title={d.id ? "Edit post" : "New post"} onCancel={onCancel} onSave={save} onDelete={d.id ? remove : undefined} busy={busy} err={err}>
      <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
        <div>
          <label className={label}>title</label>
          <input className={input} value={d.title} onChange={(e) => set("title", e.target.value)} required />
        </div>
        <div>
          <label className={label}>slug (url)</label>
          <input className={input} value={d.slug} placeholder={slugify(d.title) || "auto"} onChange={(e) => set("slug", slugify(e.target.value))} />
        </div>
      </div>
      <div>
        <label className={label}>excerpt (one line, shown on cards)</label>
        <input className={input} value={d.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
      </div>
      <div className="grid gap-4 md:grid-cols-[auto_auto_1fr_auto] items-end">
        <div>
          <label className={label}>station</label>
          <select className={input} value={d.category} onChange={(e) => set("category", e.target.value as Post["category"])}>
            <option value="tech">TECH FM (technical)</option>
            <option value="life">VIBES FM (non-technical)</option>
          </select>
        </div>
        <div>
          <label className={label}>date</label>
          <input className={input} type="date" value={d.published_at} onChange={(e) => set("published_at", e.target.value)} />
        </div>
        <div>
          <label className={label}>tags (comma separated)</label>
          <input className={input} value={tags} onChange={(e) => setTags(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 py-2">
          <input type="checkbox" checked={d.published} onChange={(e) => set("published", e.target.checked)} className="h-5 w-5 accent-[var(--lime)]" />
          published
        </label>
      </div>
      <div>
        <label className={label}>cover image (optional)</label>
        <div className="flex gap-2 items-center">
          <input className={input} value={d.cover_url ?? ""} onChange={(e) => set("cover_url", e.target.value)} placeholder="https://… or upload →" />
          <ImageUpload label="upload" onUploaded={(url) => set("cover_url", url)} />
        </div>
      </div>
      <MarkdownField value={d.body} onChange={(v) => set("body", v)} rows={24} />
    </EditorFrame>
  );
}
