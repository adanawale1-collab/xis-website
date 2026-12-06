import Image from "next/image";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";
import { DirectoryHelp } from "@/components/directory-help";
export const dynamic = "force-dynamic";
type Post = {
  id: string;
  title_so: string;
  excerpt_so: string | null;
  body_so: string | null;
  cover_path: string | null;
  published_at: string | null;
};
export default async function News() {
  const db = createPublicSupabaseClient();
  let posts: Post[] = [],
    failed = false;
  try {
    const result = await db
      .from("posts")
      .select("id,title_so,excerpt_so,body_so,cover_path,published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    failed = Boolean(result.error);
    posts = (result.data || []) as unknown as Post[];
  } catch {
    failed = true;
  }
  function url(p: string | null) {
    if (p?.startsWith("https://ysisqvhtnwjcaklmjxrp.supabase.co/storage/v1/object/public/")) return p;
    return p
      ? db.storage.from("public-media").getPublicUrl(p).data.publicUrl
      : "";
  }
  return (
    <main lang="so">
      <div className="page-hero">
        <div className="container">
          <div className="eyebrow">Wararka XIS</div>
          <h1>Wararka iyo bayaannada rasmiga ah</h1>
          <p>
            La soco hawlaha, go’aannada iyo war-saxaafadeedyada Xisbiga
            Isbeddel-doonka Soomaaliyeed.
          </p>
        </div>
      </div>
      <section>
        <div className="container news-public-grid">
          {failed ? (
            <div className="panel" role="status">
              <h2>Xogta hadda lama soo qaadi karo</h2>
              <p>
                Cilad farsamo ayaa dhacday. Tani ma caddaynayso in diiwaannadu
                madhan yihiin.
              </p>
              <Link href="/news">Dib u fur bogga</Link>
            </div>
          ) : posts.length === 0 ? (
            <div className="panel">
              <h2>Wali war lama daabicin</h2>
            </div>
          ) : (
            posts.map((p) => (
              <article className="news-public-card" key={p.id}>
                {p.cover_path && (
                  <Image
                    src={url(p.cover_path)}
                    alt={p.title_so}
                    width={800}
                    height={450}
                  />
                )}
                <div>
                  <small>
                    {p.published_at
                      ? new Date(p.published_at).toLocaleDateString("en-GB", {
                          timeZone: "UTC",
                        })
                      : "XIS"}
                  </small>
                  <h2>{p.title_so}</h2>
                  <p>{p.excerpt_so}</p>
                  <details>
                    <summary>Akhri warka oo dhan</summary>
                    <p className="news-body">{p.body_so}</p>
                  </details>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
      <DirectoryHelp kind="news" />
    </main>
  );
}
