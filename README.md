# Lion City Stories 🌆

My portfolio as a small open-world game. A 3D night-time Singapore you can drive around, where every glowing marker is a section of the site. Every page is also plain, readable text, so nobody has to drive to read anything.

| In the game | What it is | Route |
| --- | --- | --- |
| Story Missions | research | `/research` |
| Side Hustles | course / mod / side projects | `/projects` |
| Jobs | internships & work | `/work` |
| Community Service | volunteering, teaching | `/volunteering` |
| Radio | blog. **TECH FM** = technical, **VIBES FM** = non-technical | `/radio` |
| Stats | education, every headline result, skills | `/stats` |
| Phone | contact | `/phone` |
| Mission briefing | detail page for any entry | `/m/<slug>` |
| Admin garage | edit everything | `/admin` |

**Stack:** Next.js 16 (App Router, Cache Components) · React Three Fiber · Tailwind v4 · Supabase (Postgres + Auth + Storage) · Vercel.

---

## Run it locally

Needs Node 20+. This machine's system Node is 12, so a conda env with Node 22 is used:

```bash
export PATH=~/miniconda3/envs/web/bin:$PATH   # or: conda activate web
cd ~/portfolio
npm install
npm run dev          # http://localhost:3000
```

Without Supabase keys the site runs entirely on **`src/lib/seed.ts`** (all the CV content is in there), so it works offline.

## Adding content

### Option A: the admin panel (once Supabase is connected)
Go to `/admin`, sign in, then **+ New**. Every entry has:
- **summary**: 1–2 sentences, shown on cards
- **results / stats**: value + label pairs (e.g. `26/27` / `AUROC wins`). These become the big HUD numbers and show up on the Stats → Results wall automatically
- **body**: Markdown with a live preview. The **+ image** button uploads to Supabase Storage and inserts the image
- **featured ★**: shows it on the home page under "Greatest hits"
- **order**: lower numbers come first
- **published**: untick to keep it as a draft

When you save, the public site updates straight away (the content cache is refreshed on save).

### Option B: edit `src/lib/seed.ts`
Good for bulk edits before Supabase is set up. Run `npm run seed` afterwards to push the changes into Supabase (it upserts by slug, so it's safe to re-run).

## Supabase setup (one time, ~5 min)

1. Create a project at [supabase.com](https://supabase.com) (choose the Singapore region).
2. **SQL Editor → New query** → paste all of [`supabase/schema.sql`](supabase/schema.sql) → **Run**. This creates the tables, row-level security, and a public `media` storage bucket.
3. **Authentication → Users → Add user**: your email + a password, with *auto-confirm* on.
4. Make yourself admin (SQL editor):
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
5. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up". Only you should have an account.
6. `cp .env.example .env.local` and fill it in from **Project Settings → API**.
7. `npm run seed`, then restart `npm run dev`.

Security model: anyone can read rows where `published = true`. Writes are only allowed when `is_admin()` is true for the signed-in user (enforced by Postgres RLS, not by the UI). The service-role key is only used by the local seed script and never goes to the browser or to Vercel.

## Deploy to Vercel

1. Push this repo to GitHub.
2. [vercel.com/new](https://vercel.com/new) → import the repo (framework: Next.js, no config needed).
3. Add these environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL` (your Vercel URL or custom domain). **Don't** add the service-role key.
4. Deploy. Every push to `main` redeploys automatically.

## Customising

- **Name, bio, links**: `src/lib/site.ts`
- **Section names / colours / blurbs**: `sections` in `src/lib/site.ts`
- **News ticker headlines + "current objective"**: `src/app/page.tsx`
- **Skills & coursework**: `src/app/stats/page.tsx`
- **City layout, marker positions**: `src/components/city/layout.ts`
- **3D scene (buildings, car physics, camera)**: `src/components/city/CityScene.tsx`
- **Colours & fonts**: `src/app/globals.css`, `src/app/layout.tsx`
- **CV download**: drop a PDF in `public/` and link it from `src/app/phone/page.tsx`
