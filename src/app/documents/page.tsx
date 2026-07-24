"use client";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
type Doc = {
  id: string;
  title_so: string;
  category: string;
  file_path: string;
  storage_bucket: string;
  created_at: string;
};
export default function Documents() {
  const [docs, setDocs] = useState<Doc[]>([]),
    [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const { data } = await createClient()
      .from("documents")
      .select("id,title_so,category,file_path,storage_bucket,created_at")
      .eq("is_public", true)
      .order("created_at", { ascending: false });
    setDocs((data || []) as Doc[]);
    setLoading(false);
  }, []);
  useEffect(() => {
    const t = setTimeout(load, 0);
    return () => clearTimeout(t);
  }, [load]);
  function url(d: Doc) {
    return createClient()
      .storage.from(d.storage_bucket)
      .getPublicUrl(d.file_path).data.publicUrl;
  }
  return (
    <main>
      <div className="page-hero">
        <div className="container">
          <div className="eyebrow">Maktabadda XIS</div>
          <h1>Dukumentiyada rasmiga ah</h1>
          <p>
            Dastuurka, barnaamijka siyaasadeed, xeerarka doorashada iyo
            warbixinnada dadweynaha.
          </p>
        </div>
      </div>
      <section>
        <div className="container document-public-grid">
          {loading ? (
            <div className="panel">Dukumentiyada ayaa la soo qaadayaa…</div>
          ) : docs.length === 0 ? (
            <div className="panel">
              <h2>Wali dukumenti lama daabicin</h2>
            </div>
          ) : (
            docs.map((d) => (
              <article key={d.id}>
                <div className="document-icon">PDF</div>
                <div>
                  <small>{d.category}</small>
                  <h2>{d.title_so}</h2>
                  <span>{new Date(d.created_at).toLocaleDateString()}</span>
                  <a
                    className="btn btn-primary"
                    href={url(d)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Fur / Soo dejiso
                  </a>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
