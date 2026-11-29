import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getPosts } from "@/lib/content";
import { Markdown, Tags, formatDate, stations } from "@/components/ui";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/radio/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPost(slug);
  return p ? { title: p.title, description: p.excerpt } : {};
}

export default async function PostPage({ params }: PageProps<"/radio/[slug]">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const st = stations[post.category];
  const words = post.body.split(/\s+/).length;
  const mins = Math.max(1, Math.round(words / 220));

  return (
    <article className="mx-auto max-w-3xl px-4 pt-10 pb-6">
      <Link href="/radio" className="font-mono text-sm uppercase tracking-widest text-violet hover:underline">
        ◂ Radio
      </Link>
      <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-sm">
        <span className="px-2 py-0.5 text-night font-bold" style={{ background: st.color }}>
          {st.name} {st.freq}
        </span>
        <span className="text-muted">
          {formatDate(post.published_at)} · {mins} min read
        </span>
      </div>
      <h1 className="mt-4 text-4xl md:text-5xl font-bold leading-tight tracking-tight">{post.title}</h1>
      <p className="mt-3 text-xl text-muted">{post.excerpt}</p>
      {post.cover_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.cover_url} alt="" className="mt-8 w-full border-2 border-line" />
      )}
      <hr className="my-8 border-line" />
      <Markdown>{post.body}</Markdown>
      <div className="mt-10">
        <Tags tags={post.tags} />
      </div>
    </article>
  );
}
