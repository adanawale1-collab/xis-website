import Link from "next/link";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
type Region = {
  id: number;
  name_so: string;
  name_en: string;
  description_so: string | null;
  leader_name: string | null;
  contact_phone: string | null;
  office_address: string | null;
};
type Branch = {
  id: string;
  name_so: string;
  name_en: string | null;
  country: string;
  city: string | null;
  description_so: string | null;
  leader_name: string | null;
  contact_phone: string | null;
  branch_type: string;
};
export default async function Regions() {
  const supabase = createPublicSupabaseClient();
  let regions: Region[] = [],
    branches: Branch[] = [];
  let regionsFailed = false,
    branchesFailed = false;
  try {
    const [r, b] = await Promise.all([
      supabase
        .from("regions")
        .select(
          "id,name_so,name_en,description_so,leader_name,contact_phone,office_address",
        )
        .eq("status", "published")
        .order("id"),
      supabase
        .from("branches")
        .select(
          "id,name_so,name_en,country,city,description_so,leader_name,contact_phone,branch_type",
        )
        .eq("status", "published")
        .order("country")
        .order("name_so"),
    ]);
    regionsFailed = Boolean(r.error);
    branchesFailed = Boolean(b.error);
    regions = (r.data || []) as Region[];
    branches = (b.data || []) as Branch[];
  } catch {
    regionsFailed = true;
    branchesFailed = true;
  }
  return (
    <main lang="so">
      <div className="page-hero">
        <div className="container">
          <div className="eyebrow">Laamaha XIS</div>
          <h1>Gobollada iyo laamaha XIS</h1>
          <p>
            Ka hel diiwaannada gobollada iyo laamaha dibadda ee lagu daabacay
            website-ka. Magacyada, masuuliyiinta iyo meelaha xiriirka waxaa la
            muujinayaa marka xogtooda dadweyne la daabaco.
          </p>
        </div>
      </div>
      <section>
        <div className="container">
          <h2>Diiwaannada gobollada</h2>
          <p>
            Liiska hoose wuxuu ka kooban yahay diiwaannada hadda la daabacay.
            Qoraal ama xiriir aan ka muuqan diiwaan lagama soo qaadan karo in la
            xaqiijiyay.
          </p>
          {regionsFailed ? (
            <div className="notice" role="status">
              <p>Xogta gobollada hadda lama soo qaadi karo.</p>
              <Link href="/regions">Dib u fur bogga</Link>
            </div>
          ) : regions.length === 0 ? (
            <p>Weli diiwaan gobol laguma daabicin boggan.</p>
          ) : (
            <div className="region-public-grid">
              {regions.map((r) => (
                <article className="card" key={r.id}>
                  <h3>{r.name_so}</h3>
                  <small lang="en">{r.name_en}</small>
                  {r.description_so && <p>{r.description_so}</p>}
                  {r.leader_name && (
                    <p>
                      <strong>Masuulka:</strong> {r.leader_name}
                    </p>
                  )}
                  {r.contact_phone && (
                    <p>
                      <strong>Telefoon:</strong> {r.contact_phone}
                    </p>
                  )}
                  {r.office_address && (
                    <p>
                      <strong>Cinwaan:</strong> {r.office_address}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
          <h2 className="branch-heading">Laamaha dibadda</h2>
          {branchesFailed ? (
            <div className="notice" role="status">
              <p>Xogta laamaha dibadda hadda lama soo qaadi karo.</p>
              <Link href="/regions">Dib u fur bogga</Link>
            </div>
          ) : branches.length === 0 ? (
            <p>
              Weli laan dibadeed laguma daabicin boggan. Tani waxay tilmaamaysaa
              xogta website-ka ee la heli karo, mana xaqiijinayso xaaladda laan
              aan halkan lagu diiwaangelin.
            </p>
          ) : (
            <div className="branch-grid">
              {branches.map((b) => (
                <article className="panel" key={b.id}>
                  <h3>{b.name_so}</h3>
                  {b.name_en && <small lang="en">{b.name_en}</small>}
                  <p>{[b.city, b.country].filter(Boolean).join(", ")}</p>
                  {b.description_so && <p>{b.description_so}</p>}
                  {b.leader_name && (
                    <p>
                      <strong>Masuulka:</strong> {b.leader_name}
                    </p>
                  )}
                  {b.contact_phone && (
                    <p>
                      <strong>Telefoon:</strong> {b.contact_phone}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
      <section>
        <div className="container prose">
          <h2>Sidee loo akhriyaa diiwaan kasta?</h2>
          <p>
            Magaca Soomaaliga iyo magaca Ingiriisiga, marka uu jiro, waxay kaa
            caawinayaan aqoonsiga diiwaanka. Sharaxaadda, magaca masuulka,
            telefoonka iyo cinwaanka waxaa la soo bandhigaa keliya haddii
            diiwaanka la daabacay lagu daray. Meel bannaan ha ku buuxin magac
            ama lambar laga helay il kale adigoon xaqiijin.
          </p>
          <p>
            Gobol liiska ku jira keligiis ma caddaynayo in xafiis gaar ahi furan
            yahay ama in qof masuul ah la magacaabay. Haddii aad doonayso xog
            aan boggu bixin, isticmaal{" "}
            <Link href="/contact">bogga xiriirka</Link> oo sheeg gobolka ama
            laanta aad ka hadlayso.
          </p>
          <h2>Xog kale oo la xiriirta</h2>
          <p>
            <Link href="/leadership">Bogga hoggaanka</Link> wuxuu leeyahay
            diiwaannada dadka la daabacay;{" "}
            <Link href="/documents">maktabadda dukumentiyada</Link> waxay
            bixisaa faylasha dadweynaha ee la heli karo. Labadaas meelood iyo
            liiskan gobolladu waxay soo bandhigaan noocyo xogeed kala duwan. Ka
            hubi diiwaanka asalka ah magaca ama xilka aad tixraacayso.
          </p>
          <h2>Haddii xog u baahan tahay sixid</h2>
          <p>
            Ku dar URL-ka bogga iyo magaca diiwaanka markaad qalad soo
            sheegayso. Ha dirin password, koodh gelitaan ama faahfaahin xubin oo
            gaar ah. Su’aal cad oo ku saabsan xogta muuqata ayaa ka caawinaysa
            maamulka inuu fahmo waxa la hubinayo.
          </p>
        </div>
      </section>
    </main>
  );
}
