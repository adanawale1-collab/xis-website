"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
type Post = {
  id: string;
  title_so: string;
  excerpt_so: string | null;
  body_so: string | null;
  cover_path: string | null;
  published_at: string | null;
};
export default function News() {
  const [posts, setPosts] = useState<Post[]>([]),
    [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const { data } = await createClient()
      .from("posts")
      .select("id,title_so,excerpt_so,body_so,cover_path,published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    setPosts((data || []) as Post[]);
    setLoading(false);
  }, []);
  useEffect(() => {
    const t = setTimeout(load, 0);
    return () => clearTimeout(t);
  }, [load]);
  function url(p: string | null) {
    return p
      ? createClient().storage.from("public-media").getPublicUrl(p).data
          .publicUrl
      : "";
  }
  return (
    <main>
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
          {loading ? (
            <div className="panel">Wararka ayaa la soo qaadayaa…</div>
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
                      ? new Date(p.published_at).toLocaleDateString()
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
    </main>
  );
}
