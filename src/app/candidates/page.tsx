import Image from "next/image";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";
import { DirectoryHelp } from "@/components/directory-help";
export const dynamic = "force-dynamic";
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
export default async function CandidatesPage() {
  const db = createPublicSupabaseClient();
  let candidates: Candidate[] = [],
    failed = false;
  try {
    const result = await db
      .from("candidates")
      .select(
        "id,full_name,position_so,biography_so,manifesto_so,photo_path,video_url,regions(name_so)",
      )
      .eq("status", "published")
      .order("created_at", { ascending: false });
    failed = Boolean(result.error);
    candidates = (result.data || []) as unknown as Candidate[];
  } catch {
    failed = true;
  }
  function url(path: string | null) {
    if (path?.startsWith("https://ysisqvhtnwjcaklmjxrp.supabase.co/storage/v1/object/public/")) return path;
    return path
      ? db.storage.from("public-media").getPublicUrl(path).data.publicUrl
      : "";
  }
  return (
    <main lang="so">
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
            {failed ? (
              <div className="panel" role="status">
                <h2>Xogta hadda lama soo qaadi karo</h2>
                <p>
                  Cilad farsamo ayaa dhacday. Tani ma caddaynayso in diiwaannadu
                  madhan yihiin.
                </p>
                <Link href="/candidates">Dib u fur bogga</Link>
              </div>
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
                    <Image
                      src={url(c.photo_path)}
                      alt={c.full_name}
                      width={800}
                      height={900}
                    />
                  ) : (
                    <div className="candidate-public-placeholder">XIS</div>
                  )}
                  <div>
                    {c.regions?.name_so && <span>{c.regions.name_so}</span>}
                    <h2>{c.full_name}</h2>
                    <strong>{c.position_so}</strong>
                    {c.biography_so && <p>{c.biography_so}</p>}
                    {c.manifesto_so && (
                      <details>
                        <summary>Akhri barnaamijka</summary>
                        <p>{c.manifesto_so}</p>
                      </details>
                    )}
                    {c.video_url && /^https?:\/\//i.test(c.video_url) && (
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
      <DirectoryHelp kind="candidates" />
    </main>
  );
}
