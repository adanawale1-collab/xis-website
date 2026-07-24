import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function NewsArticle({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: post } = await supabase
    .from("posts")
    .select("title_so,excerpt_so,body_so,cover_path,published_at")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!post) notFound();

  return (
    <main className="article-page">
      <article>
        <p className="eyebrow">Wararka XIS</p>
        <h1>{post.title_so}</h1>
        {post.published_at && (
          <time dateTime={post.published_at}>
            {new Date(post.published_at).toLocaleDateString("so-SO")}
          </time>
        )}
        {post.cover_path && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.cover_path} alt={post.title_so} />
        )}
        {post.excerpt_so && <strong>{post.excerpt_so}</strong>}
        <div className="article-body">
          {String(post.body_so || "")
            .split(/\n{2,}/)
            .map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
      </article>
    </main>
  );
}
