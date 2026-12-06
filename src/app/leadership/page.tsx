import Image from "next/image";
import Link from "next/link";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
type Leader = {
  id: string;
  full_name: string;
  title_so: string;
  title_en: string | null;
  biography_so: string | null;
  biography_en: string | null;
  photo_path: string | null;
};
export default async function LeadershipPage() {
  const supabase = createPublicSupabaseClient();
  let leaders: Leader[] = [],
    failed = false;
  try {
    const result = await supabase
      .from("leaders")
      .select(
        "id,full_name,title_so,title_en,biography_so,biography_en,photo_path",
      )
      .eq("status", "published")
      .order("sort_order")
      .order("full_name");
    failed = Boolean(result.error);
    leaders = (result.data || []) as Leader[];
  } catch {
    failed = true;
  }
  const image = (path: string) =>
    supabase.storage.from("public-media").getPublicUrl(path).data.publicUrl;
  return (
    <main lang="so">
      <div className="page-hero">
        <div className="container">
          <div className="eyebrow">Hoggaanka XIS</div>
          <h1>Hoggaanka XIS</h1>
          <p>
            Boggan waxaa lagu soo bandhigaa diiwaannada hoggaanka ee loo
            daabacay dadweynaha. Ka eeg magaca, xilka iyo taariikh nololeedka
            qof kasta marka xogtiisa la soo bandhigo.
          </p>
        </div>
      </div>
      <section>
        <div className="container">
          {failed ? (
            <div className="notice" role="status">
              <h2>Xogta hadda lama soo qaadi karo</h2>
              <p>
                Cilad farsamo ayaa ka hor istaagtay soo bandhigidda diiwaannada.
                Tani ma xaqiijinayso in liisku madhan yahay.
              </p>
              <Link href="/leadership">Dib u fur bogga</Link>
            </div>
          ) : leaders.length === 0 ? (
            <div className="panel">
              <h2>Weli hoggaan laguma daabicin boggan</h2>
              <p>
                Ma jiro diiwaan hoggaan oo hadda dadweynaha loogu daabacay
                website-ka. Marka diiwaan la daabaco, xogtiisa ayaa halkan ka
                muuqanaysa.
              </p>
            </div>
          ) : (
            <div className="leadership-grid">
              {leaders.map((x) => (
                <article className="leadership-card" key={x.id}>
                  {x.photo_path ? (
                    <Image
                      src={image(x.photo_path)}
                      alt={x.full_name}
                      width={700}
                      height={760}
                    />
                  ) : (
                    <div className="leadership-placeholder" aria-hidden="true">
                      XIS
                    </div>
                  )}
                  <div>
                    <h2>{x.full_name}</h2>
                    <p>
                      <strong>{x.title_so}</strong>
                    </p>
                    {x.title_en && <small lang="en">{x.title_en}</small>}
                    {x.biography_so && <p>{x.biography_so}</p>}
                    {x.biography_en && (
                      <details lang="en">
                        <summary>Read biography in English</summary>
                        <p>{x.biography_en}</p>
                      </details>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
      <section>
        <div className="container prose">
          <h2>Maxaa ka muuqda diiwaanka qofka?</h2>
          <p>
            Diiwaan la daabacay wuxuu muujin karaa magaca qofka, xilkiisa
            Soomaaliga ama Ingiriisiga, sawir iyo taariikh nololeed. Faahfaahin
            kasta waxay ku xiran tahay waxa diiwaanka lagu daray. Haddii sawir
            ama qoraal dheeraad ahi aanu muuqan, ha u qaadan in xog kale la
            xaqiijiyay ama qof kale xilka hayo.
          </p>
          <h2>Sidee loo fahmaa liis madhan?</h2>
          <p>
            Liis madhan wuxuu ka dhigan yahay in boggu aanu waqtigaas soo
            bandhigayn diiwaan la daabacay. Keligiis ma xaqiijinayo in doorasho
            la qabtay, in aan la qaban ama in qof la magacaabay. Xog ku saabsan
            dhacdo gaar ah ka hubi <Link href="/news">wararka la daabacay</Link>{" "}
            iyo <Link href="/documents">dukumentiyada dadweynaha</Link> ee la
            heli karo.
          </p>
          <h2>Hoggaan, musharrax iyo laan</h2>
          <p>
            <Link href="/candidates">Bogga musharrixiinta</Link>,{" "}
            <Link href="/regions">bogga gobollada iyo laamaha</Link> iyo boggan
            hoggaanku waa qaybo kala duwan oo website-ka ah. Marka aad magac ama
            xil tixraacayso, sheeg bogga aad ka aragtay iyo qoraalka uu
            diiwaankaasi bixinayo. Ha isku beddelin xog ka timid qaybo kala
            duwan.
          </p>
          <h2>Soo sheeg xog u baahan hubin</h2>
          <p>
            Haddii magac, xil ama link u baahan yahay sixid, isticmaal{" "}
            <Link href="/contact">bogga xiriirka</Link>. Ku dar URL-ka iyo
            faahfaahinta muuqata ee aad ka hadlayso. Ha soo dirin password, OTP
            ama xog gaar ah oo qof kale leeyahay. Tani waxay sahlaysaa in
            su’aasha lagu xiro diiwaanka saxda ah.
          </p>
        </div>
      </section>
    </main>
  );
}
