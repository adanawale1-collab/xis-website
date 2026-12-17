"use client";
import Link from "next/link";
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
// Official party documents shipped with the site (public/documents). Always listed, even when no database records are public.
const OFFICIAL = [
  { title: "Dastuurka Xisbiga Isbeddel-doonka Soomaaliyeed (XIS)", category: "Dastuur", note: "Qoraalka dastuurka ee ku-meel-gaarka ah · 2026", href: "/documents/Dastuurka-XIS.pdf" },
  { title: "Aragtida, Himilada iyo Barnaamijka Siyaasadeed ee XIS", category: "Barnaamij siyaasadeed", note: "Barnaamijka siyaasadeed ee rasmiga ah · 2026", href: "/documents/Barnaamijka-Siyaasadeed-XIS.pdf" },
];
export default function Documents() {
  const [docs, setDocs] = useState<Doc[]>([]),
    [loading, setLoading] = useState(true),
    [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    const { data, error } = await createClient()
      .from("documents")
      .select("id,title_so,category,file_path,storage_bucket,created_at")
      .eq("is_public", true)
      .order("created_at", { ascending: false });
    setDocs((data || []) as Doc[]);
    setFailed(Boolean(error));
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
          {OFFICIAL.map((d) => (
            <article key={d.href}>
              <div className="document-icon">PDF</div>
              <div>
                <small>{d.category}</small>
                <h2>{d.title}</h2>
                <span>{d.note}</span>
                <a className="btn btn-primary" href={d.href} target="_blank" rel="noreferrer">Fur / Soo dejiso</a>
              </div>
            </article>
          ))}
          {loading ? null : failed ? (
            <div className="panel" role="alert"><p>Dukumentiyada kale hadda lama soo qaadi karin.</p><button type="button" className="btn btn-outline" onClick={load}>Mar kale isku day</button></div>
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
      <section><div className="container prose">
        <h2>Sida loo isticmaalo maktabadda</h2>
        <p>Boggan wuxuu soo bandhigaa dukumentiyada maamulka website-ku u calaamadeeyay dadweyne. Ka eeg cinwaanka, qaybta iyo taariikhda ku xigta dukumenti kasta ka hor intaadan furin. Badhanka Fur / Soo dejiso wuxuu kuu gudbinayaa faylka la xiriira diiwaankaas. Haddii liisku madhan yahay, boggu ma soo bandhigayo fayl dadweyne waqtigaas; ha ka samayn qiyaas ku saabsan dukumenti aan liiska ku jirin.</p>
        <h2>Hubi isha aad tixraacayso</h2>
        <p>Markaad qoraal ka soo xiganayso dukumenti, qor cinwaanka iyo link-ga faylka asalka ah. Taariikhda diiwaanka website-ka iyo taariikhda ku qoran faylku isku macne ma aha mar kasta. Haddii lambarka nooca ama taariikhda ansixinta aan la muujin, ha qiyaasin; adeegso waxa aad si toos ah u arki karto, su&#39;aashana u gudbi cidda daabacday.</p>
        <p>Faahfaahin dheeraad ah ka akhri <Link href="/guides/helidda-dukumentiyada-dadweynaha">hagitaanka helidda dukumentiyada</Link>. Waxa uu sharxayaa kala duwanaanta bog kooban, fayl asalka ah iyo faallo, iyo waxa la sameeyo haddii liisku aanu soo muuqan.</p>
        <h2>Haddii link uusan shaqayn</h2>
        <p>Isticmaal <Link href="/contact">bogga xiriirka</Link> oo sheeg cinwaanka dukumentiga, URL-ka aad furtay iyo fariinta qaladka ee muuqata. Ku dar qalabka ama browser-ka aad isticmaalayso haddii ay arrinta sharxayso. Ha dirin password, OTP ama xog gaar ah oo aan ciladda lagu fahmayn.</p>
      </div></section>
    </main>
  );
}