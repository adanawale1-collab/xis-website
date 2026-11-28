import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { contactEmails } from "@/data/site";

export const metadata = pageMeta({
  title: "Shuruudaha isticmaalka iyo xubinimada",
  description: "Shuruudaha isticmaalka website-ka iyo app-ka XIS iyo xeerarka xubinimada: u-qalmitaanka, xuquuqda iyo waajibaadka xubnaha.",
  path: "/terms",
});

export default function Terms() {
  return (
    <main>
      <div className="page-hero">
        <div className="container">
          <div className="eyebrow">La cusboonaysiiyay 9 Agoosto 2026</div>
          <h1>Shuruudaha isticmaalka iyo xubinimada</h1>
          <p>Shuruudahani waxay khuseeyaan mareegta, app-ka iyo adeegyada xubnaha XIS.</p>
        </div>
      </div>
      <section>
        <article className="container panel legal">
          <h2>U-qalmitaanka</h2>
          <p>
            Qof Soomaali ah oo jira 15 sano ama ka weyn ayaa codsan kara xubinimo,
            isagoo aqbalaya dastuurka XIS, shuruudahan iyo siyaasadda ilaalinta xogta.
            Codsaduhu waa inuu awood sharci u leeyahay inuu bixiyo oggolaanshaha loo baahan yahay.
          </p>

          <h2>Xog sax ah iyo ilaalinta akoonka</h2>
          <p>
            Waa inaad bixisaa xog sax ah oo cusub, ilaalisaa furaha sirta ah, kana
            warbixisaa haddii akoonkaaga si aan fasax lahayn loo isticmaalo. Ha la
            wadaagin password ama OTP qof kale.
          </p>

          <h2>Hal qof, hal akoon</h2>
          <p>
            Akoonno badan, iska-dhigid qof kale, wadaagista OTP-ga, faragelinta adeegga
            iyo isku-day kasta oo lagu marin-habaabiyo nidaamka ama doorasho gudaha ah
            waa mamnuuc.
          </p>

          <h2>Ansixinta xubinimada</h2>
          <p>
            Isdiiwaangelintu si otomaatig ah uma bixiso xubinimo la ansixiyay ama xaq
            codbixin. XIS ayaa xaqiijin kara aqoonsiga iyo u-qalmitaanka ka hor inta
            aan xuquuqda xubinta la furin.
          </p>

          <h2>Doorashooyinka gudaha</h2>
          <p>
            Qaybta codbixinta looma adeegsan doono doorasho rasmi ah ilaa habraaca,
            amniga iyo natiijada ay ansixiyaan hay&apos;adaha XIS ee awoodda u leh.
            Natiijo kasta oo “live” ah waa hordhac ilaa si rasmi ah loo xaqiijiyo.
          </p>

          <h2>Joojinta ama tirtiridda</h2>
          <p>
            Akoon waa la xaddidi karaa ama la joojin karaa haddii lagu tuhmo khiyaano,
            jebin amni, ku xadgudub shuruudahan ama jebinta dastuurka XIS. Waxaad
            codsan kartaa tirtiridda akoonka adigoo raacaya bogga
            {" "}<Link href="/delete-account">Tirtir akoonka</Link>.
          </p>

          <h2>Helitaanka adeegga</h2>
          <p>
            Waxaan ku dadaalaynaa in adeeggu shaqeeyo, laakiin ma ballanqaadi karno inuu
            mar kasta khalad la&apos;aan ama hakad la&apos;aan noqonayo. Waxaan beddeli karnaa
            ama si ku-meel-gaar ah u joojin karnaa qayb adeegga ka mid ah si loo ilaaliyo
            amniga, loo dayactiro ama loo waafajiyo sharciga.
          </p>

          <h2>Isbeddelka shuruudaha</h2>
          <p>
            Shuruudahan waa la cusboonaysiin karaa. Taariikhda kore ayaa muujinaysa
            cusboonaysiintii ugu dambaysay; isbeddel weyn waxaa lagu ogeysiin doonaa
            mareegta ama habka xiriirka ee akoonka.
          </p>

          <h2>Xiriir</h2>
          <p>
            Su&apos;aalaha shuruudahan u dir
            {" "}<a href={`mailto:${contactEmails.support}`}>{contactEmails.support}</a>.
          </p>
        </article>
      </section>
    </main>
  );
}
