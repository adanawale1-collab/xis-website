import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { contactEmails } from "@/data/site";

// /delete-account re-exports this page and its metadata; both point their canonical at /data-deletion.
export const metadata = pageMeta({
  title: "Tirtir akoonka iyo xogta",
  description: "Sida loo codsado tirtiridda akoonka XIS iyo xogta la xiriirta, oo ay ku jiraan xogta website-ka, app-ka iyo adeegyada Meta.",
  path: "/data-deletion",
});

const deletionSubject = encodeURIComponent("Codsi tirtiridda akoonka XIS");

export default async function DataDeletionPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  return (
    <main>
      <div className="page-hero">
        <div className="container">
          <div className="eyebrow">Xakamaynta xogtaada</div>
          <h1>Tirtir akoonka iyo xogta</h1>
          <p>Boggan waxaad ka bilaabi kartaa codsiga tirtiridda akoonka XIS.</p>
        </div>
      </div>
      <section>
        <article className="container panel legal">
          {code ? (
            <p>
              Codsigaaga Facebook data deletion waa la helay. Lambarka raadraaca waa
              {" "}<strong>{code}</strong>.
            </p>
          ) : (
            <>
              <h2>Sida loo codsado</h2>
              <ol>
                <li>Ka soo dir email-ka ku xiran akoonkaaga XIS.</li>
                <li>Subject-ka ku qor “Codsi tirtiridda akoonka XIS”.</li>
                <li>Ku dar magacaaga buuxa; ha ku darin password ama OTP.</li>
              </ol>
              <p>
                <a className="btn btn-primary" href={`mailto:${contactEmails.support}?subject=${deletionSubject}`}>
                  Dir codsiga tirtiridda
                </a>
              </p>
              <p>
                Haddii link-ga email-ku kuu furmi waayo, codsiga u dir
                {" "}<a href={`mailto:${contactEmails.support}`}>{contactEmails.support}</a>.
              </p>

              <h2>Waxa la tirtiro</h2>
              <p>
                Marka lahaanshaha akoonka la xaqiijiyo, waxaan tirtirnaa akoonka,
                profile-ka, xogta xiriirka, xaaladda xubinimada iyo xogta kale ee qofka
                ku xiran ee aan sharci ama amni ahaan loo baahnayn.
              </p>

              <h2>Muddada</h2>
              <p>
                Waxaan xaqiijinnaa codsiga, kadibna xogta la tirtiri karo waxaan ka
                saarnaa nidaamka shaqaynaya 30 maalmood gudahood. Nuqullada kaydka ahi
                waxay sii jiri karaan ilaa 90 maalmood. Diiwaanno yar ayaa la hayn karaa
                haddii sharci, amni ama xallinta muran ay sidaas u baahan yihiin.
              </p>

              <h2>Facebook ama adeeg kale oo ku xiran</h2>
              <p>
                Xiriirka Facebook waxaa laga goyn karaa qaybta maamulka. Codsiga la
                xaqiijiyay wuxuu sidoo kale tirtirayaa tokens-ka iyo xogta koontada
                bulshada ee nidaamka XIS lagu kaydiyay.
              </p>
            </>
          )}
          <p><Link href="/privacy">Akhri siyaasadda ilaalinta xogta</Link></p>
        </article>
      </section>
    </main>
  );
}
