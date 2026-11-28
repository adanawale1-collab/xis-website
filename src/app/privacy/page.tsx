import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { contactEmails } from "@/data/site";

export const metadata = pageMeta({
  title: "Siyaasadda ilaalinta xogta",
  description: "Siyaasadda ilaalinta xogta ee XIS: sida xisbigu u ururiyo, u isticmaalo, u kaydiyo una tirtiro xogta xubnaha iyo isticmaaleyaasha.",
  path: "/privacy",
});

export default function Privacy() {
  return (
    <main>
      <div className="page-hero">
        <div className="container">
          <div className="eyebrow">La cusboonaysiiyay 9 Agoosto 2026</div>
          <h1>Siyaasadda ilaalinta xogta</h1>
          <p>Sida XIS u ururiyo, u isticmaalo, u kaydiyo una ilaaliyo xogta xubnaha iyo booqdayaasha.</p>
        </div>
      </div>
      <section>
        <article className="container panel legal">
          <h2>Xogta aan ururinno</h2>
          <p>
            Marka aad xubinimo codsato waxaan ururin karnaa magaca, taariikhda dhalashada,
            email-ka, telefoonka, waddanka, magaalada, laanta ama gobolka, xaaladda
            xubinimada iyo diiwaannada amniga. Haddii aad isticmaasho qaybaha xubnaha,
            waxaan sidoo kale kaydin karnaa xogta gelitaanka, oggolaanshaha iyo hawlaha
            lagama maarmaanka u ah maamulka akoonka.
          </p>

          <h2>Sababta aan xogta u isticmaalno</h2>
          <p>
            Xogta waxaa loo isticmaalaa diiwaangelinta iyo maamulka xubinimada,
            xaqiijinta aqoonsiga iyo da&apos;da, ilaalinta amniga, fariimaha adeegga,
            ka hortagga khiyaanada iyo—marka si rasmi ah loo hawlgeliyo—maamulka
            doorashooyinka gudaha. Xogta looma iibiyo cid kale.
          </p>

          <h2>Xog xasaasi ah iyo oggolaansho</h2>
          <p>
            Xubinimada xisbi siyaasadeed waxay muujin kartaa aragti siyaasadeed. Waxaan
            xogtan u farsamaynaa oo keliya ujeeddooyinka lagu sheegay siyaasaddan iyo
            oggolaanshaha aad bixiso marka aad codsato xubinimada. Waad ka noqon kartaa
            oggolaanshaha adigoo codsanaya in akoonkaaga la tirtiro.
          </p>

          <h2>Adeeg-bixiyeyaasha</h2>
          <p>
            XIS wuxuu adeegsanayaa adeeg-bixiyeyaal farsamo oo lagama maarmaan ah,
            oo ay ku jiraan Supabase (xogta iyo gelitaanka), Vercel (martigelinta)
            iyo adeeg-bixiyeyaasha email-ka ama amniga marka la hawlgeliyo. Waxay
            xogta u farsameeyaan si ay adeegga noogu bixiyaan.
          </p>

          <h2>Muddada kaydinta</h2>
          <p>
            Xogta akoonka waxaa la hayaa inta akoonku shaqaynayo. Marka codsi tirtirid
            la xaqiijiyo, xogta akoonka ee aan sharci ama amni ahaan loo baahnayn waxaa
            la tirtiro ama laga dhigo mid aan qof lagu aqoonsan karin 30 maalmood
            gudahood. Nuqullada kaydka ah waxay sii jiri karaan ilaa 90 maalmood ka hor
            inta aan si otomaatig ah loo tirtirin. Diiwaannada looga baahan yahay amni,
            xallinta muran ama waajib sharci waxaa la hayn karaa muddada lagama maarmaanka ah.
          </p>

          <h2>Xuquuqdaada</h2>
          <p>
            Waxaad codsan kartaa nuqul, sixid, xaddidid ama tirtirid xogtaada. Waxaad
            sidoo kale ka noqon kartaa oggolaanshaha ama waydiin kartaa sida xogtaada
            loo isticmaalay. Faahfaahinta tirtiridda akoonka ka eeg bogga
            {" "}<Link href="/delete-account">Tirtir akoonka</Link>.
          </p>

          <h2>Amniga iyo carruurta</h2>
          <p>
            Waxaan adeegsanaynaa HTTPS, xakamaynta gelitaanka, row-level security,
            audit logs iyo kayd joogto ah. Adeeggu waxaa loogu talagalay dadka jira
            15 sano ama ka weyn; si ula kac ah ugama ururinno xog carruur ka yar 15 sano.
          </p>

          <h2>Nagala soo xiriir</h2>
          <p>
            Su&apos;aalaha asturnaanta ama codsiyada xuquuqda xogta u dir
            {" "}<a href={`mailto:${contactEmails.support}`}>{contactEmails.support}</a>.
          </p>
        </article>
      </section>
    </main>
  );
}
