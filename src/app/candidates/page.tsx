"use client";
import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
type Candidate = {
  id: string;
  full_name: string;
  position_so: string;
  biography_so: string | null;
  manifesto_so: string | null;
  photo_path: string | null;
  video_url: string | null;
  regions: { name_so: string } | null;
};
export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]),
    [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const { data } = await createClient()
      .from("candidates")
      .select(
        "id,full_name,position_so,biography_so,manifesto_so,photo_path,video_url,regions(name_so)",
      )
      .eq("status", "published")
      .order("created_at", { ascending: false });
    setCandidates((data || []) as unknown as Candidate[]);
    setLoading(false);
  }, []);
  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);
  function url(path: string | null) {
    return path
      ? createClient().storage.from("public-media").getPublicUrl(path).data
          .publicUrl
      : "";
  }
  return (
    <main>
      <div className="page-hero">
        <div className="container">
          <div className="eyebrow">Musharrixiinta XIS</div>
          <h1>Baro musharrixiinta</h1>
          <p>
            Akhriso taariikh nololeedkooda, jagada ay u tartamayaan iyo
            barnaamijkooda siyaasadeed.
          </p>
        </div>
      </div>
      <section>
        <div className="container">
          <div className="candidate-public-grid">
            {loading ? (
              <div className="panel">Xogta ayaa la soo qaadayaa…</div>
            ) : candidates.length === 0 ? (
              <div className="panel">
                <h2>Wali musharrax lama daabicin</h2>
                <p>
                  Marka musharrixiinta rasmiga ah la xaqiijiyo, xogtooda ayaa
                  halkan ka muuqan doonta.
                </p>
              </div>
            ) : (
              candidates.map((c) => (
                <article className="candidate-public-card" key={c.id}>
                  {c.photo_path ? (
                    <Image src={url(c.photo_path)} alt={c.full_name} width={800} height={900} />
                  ) : (
                    <div className="candidate-public-placeholder">XIS</div>
                  )}
                  <div>
                    <span>{c.regions?.name_so || "Qaran / Qurba-joog"}</span>
                    <h2>{c.full_name}</h2>
                    <strong>{c.position_so}</strong>
                    {c.biography_so && <p>{c.biography_so}</p>}
                    {c.manifesto_so && (
                      <details>
                        <summary>Akhri barnaamijka</summary>
                        <p>{c.manifesto_so}</p>
                      </details>
                    )}
                    {c.video_url && (
                      <a
                        className="btn btn-outline"
                        href={c.video_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Daawo video
                      </a>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
