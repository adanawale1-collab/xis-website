import Link from "next/link";
import { pillars } from "@/data/site";

/* Text summarises the official PDFs in /public/documents (Barnaamijka-Siyaasadeed-XIS.pdf, Dastuurka-XIS.pdf).
   Keep it in step with those documents; do not add commitments that are not in them. */

const pillarDetail: Record<string, string> = {
  "01": "Dhalinyarada laga bilaabo 15 sano waxaa loo oggolaanayaa inay ka mid noqdaan go'aan-qaadashada xisbiga. Barnaamijku wuxuu sidoo kale soo jeedinayaa qoondo gaar ah oo dhalinyarada loogu talagalay doorashooyinka heer deegaan iyo heer qaran.",
  "02": "Dhiirrigelinta hal-abuurka tignoolajiyada iyo shirkadaha cusub, dhimista canshuuraha ganacsiyada yaryar ee dhalinyaradu leeyihiin, iyo dhisidda suuqyo xor ah oo soo jiidata maalgashiga caalamiga ah.",
  "03": "Casriyeynta manhajka waxbarashada dalka si uu ula jaanqaado suuqa shaqada ee caalamiga ah, iyo dhisidda xarumo tignoolajiyadeed oo dhalinyarada lagu baro coding-ka, AI iyo cilmiyada mustaqbalka.",
  "04": "Fududeynta in qurba-joogta Soomaaliyeed ay online uga qayb qaataan doorashooyinka dalka iyo kuwa xisbiga, iyadoo la adeegsanayo mareeg ku shaqaysa labada luqo ee Somali iyo English.",
};

export function ManifestoContent() {
  return (
    <>
      <p><strong>Halku-dhegga barnaamijka:</strong> “Awoodda Dhalinyarada, Mustaqbalka Dalka!”</p>
      <h2>Aragtida xisbiga</h2>
      <p>Aragtida XIS waa dhisidda Soomaaliya ka madax-bannaan eex, qabyaalad iyo dib-u-dhac. Waa qaran ay dhalinyaradu horseed u yihiin, kuna dhisan cadaalad, sinnaan iyo horumar dhaqaale oo casri ah, kaas oo muwaadin kastaa uu ku heli karo xuquuqdiisa asaasiga ah meel kasta oo uu dunida ka joogo.</p>
      <h2>Himilada iyo hadafyada guud</h2>
      <ul>
        <li>Hab doorasho oo daah-furan oo qof iyo cod ah, iyadoo la adeegsanayo tignoolajiyada casriga ah si dhalinyarada loogu fududeeyo ka qayb-galka siyaasadda.</li>
        <li>Dabar-goynta shaqo-la&apos;aanta dhalinyarada iyadoo loo abuurayo fursado ganacsi, tababaro xirfadeed iyo maalgashi gudaha ah.</li>
        <li>Dhisidda nidaam garsoor oo madax-bannaan, kaas oo si siman ugu shaqeeya madaxda iyo shacabka.</li>
      </ul>
      <h2>Afarta tiir ee barnaamijka</h2>
      {pillars.map((p) => (
        <div key={p.icon}>
          <h3>{p.title}</h3>
          <p>{pillarDetail[p.icon] ?? p.body}</p>
        </div>
      ))}
      <h2>Is-reeb-reebka iyo sida loo fulinayo</h2>
      <p>XIS ma aqbalayo nidaam xulasho oo ku dhisan qabiil ama saamaynta lacagta. Murashax kasta oo xisbiga metelaya waxaa lagu soo xulayaa is-reeb-reeb online ah oo mareegta xisbiga dhexdeeda ah, halkaas oo xubnaha is-diiwaangeliyay ay si toos ah go&apos;aan uga gaarayaan hoggaankooda.</p>
      <p>Faahfaahinta xuquuqda xubnaha iyo habka codbixinta waxaa lagu qeexay <Link href="/constitution">dastuurka XIS</Link>. Doorashooyinka gudaha ee socda ama dhammaaday waxaa laga eegi karaa bogga <Link href="/elections">doorashooyinka</Link>.</p>
      <a className="btn btn-primary" href="/documents/Barnaamijka-Siyaasadeed-XIS.pdf">Soo dejiso barnaamijka siyaasadeed</a>
    </>
  );
}

export function ConstitutionContent() {
  return (
    <>
      <div className="notice">Dastuurkan waxaa loo ansixiyay si ku-meel-gaar ah si loogu hago diiwaangelinta dhijitaalka ah ee XIS. Qoraalka buuxa waa faylka PDF ee hoose.</div>
      <h2>Qaybta 1aad: Aasaaska, magaca iyo astaanta</h2>
      <p><strong>Qodobka 1aad:</strong> Magaca rasmiga ahi waa Xisbiga Isbeddel-doonka Soomaaliyeed, marka la soo gaabiyona XIS. Af-Ingiriisi waxaa loogu yeeraa Somali Reform Party.</p>
      <p><strong>Qodobka 2aad:</strong> Xafiiska dhexe wuxuu ku yaallaa Muqdisho. Xisbigu wuxuu yeelan doonaa xafiisyo heer gobol, heer degmo iyo xafiisyo caalami ah oo u adeega jaaliyadaha dibadda.</p>
      <p><strong>Qodobka 3aad:</strong> Astaanta xisbigu waa goobo buluug iyo cadaan ah. Dhexdeeda waxaa ku yaal sawirka dhalinyaro horay u socota, gacmo dab qabata oo muujinaya iftiinka isbeddelka, iyo buug furan oo muujinaya aqoonta. Halku-dhegga xisbigu waa “Iftiin, Cudud, iyo Isbeddel dhab ah!”</p>
      <h2>Qaybta 2aad: Xubinnimada iyo shuruudaha</h2>
      <p><strong>Qodobka 4aad:</strong> Muwaadin kasta oo Soomaali ah oo gaaray 15 sano wuxuu xaq u leeyahay inuu is-diiwaangeliyo oo noqdo xubin buuxda. Qof kasta oo Soomaali ah wuxuu xubin ka noqon karaa meel kasta oo uu dunida ka joogo isagoo adeegsanaya mareegta rasmiga ah. Is-diiwaangelintu waxay u baahan tahay magaca buuxa, lambarka taleefanka, email-ka, da&apos;da iyo goobta uu qofku hadda deggan yahay.</p>
      <h2>Qaybta 3aad: Mareegta iyo doorashooyinka</h2>
      <p><strong>Qodobka 5aad:</strong> Xisbigu wuxuu ku shaqaynayaa hab digitaal ah. Mareegta rasmiga ahi waxay ku baxaysaa laba luqo: Somali iyo English.</p>
      <p><strong>Qodobka 6aad:</strong> Xisbigu wuxuu rumaysan yahay dimuqraadiyadda tooska ah. Doorashooyinka gudaha waxaa loo qaabeeyay sidan:</p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Nooca doorashada</th><th>Habka codaynta</th><th>Yaa codayn kara?</th></tr></thead>
          <tbody>
            <tr><td>Hoggaanka iyo maamulka xisbiga</td><td>Online, mareegta rasmiga ah</td><td>Dhammaan xubnaha xaqiijisan ee is-diiwaangeliyay</td></tr>
            <tr><td>Is-reeb-reebka xildhibaannada</td><td>Online (primary selection)</td><td>Xubnaha ku sugan deegaanka uu murashaxu u tartamayo</td></tr>
            <tr><td>Maamulada gobollada</td><td>Online (codbixin toos ah)</td><td>Xubnaha is-diiwaangeliyay ee u dhashay ama deggan gobolkaas</td></tr>
          </tbody>
        </table>
      </div>
      <p><strong>Qodobka 7aad:</strong> Si loo xaqiijiyo hufnaanta doorashada online-ka ah, codayn kasta waxaa lagu xaqiijinayaa kood hal mar ah (OTP) oo loo diro taleefanka ama email-ka gaarka ah ee xubinta inta aanu codka dhiiban.</p>
      <h2>Qaybta 4aad: Xuquuqda iyo waajibaadka xubnaha</h2>
      <p><strong>Qodobka 8aad:</strong> Xubin kasta oo buuxisay shuruudaha waxay xaq u leedahay inay codkeeda ka dhiibato doorasho kasta oo xisbiga gudihiisa ka dhacda. Waxay sidoo kale xaq u leedahay inay u tartanto boosaska hoggaanka sare ama isku soo sharaxdo doorashooyinka heer qaran haddii ay buuxiso shuruudaha booskaas.</p>
      <p><strong>Qodobka 9aad:</strong> Xubintu waa inay dhowrto mabaadi&apos;da, dastuurka iyo sumadda XIS, kana qayb qaadato dhiirrigelinta dhalinyarada iyo fidinta fikradaha horumarka ee xisbigu doonayo inuu dalka ka hirgeliyo.</p>
      <p>Barnaamijka siyaasadeed ee xisbiga waxaa laga akhrisan karaa bogga <Link href="/manifesto">barnaamijka</Link>. Haddii aad rabto inaad xubin noqoto, isticmaal <Link href="/join">foomka is-diiwaangelinta</Link>.</p>
      <a className="btn btn-primary" href="/documents/Dastuurka-XIS.pdf">Soo dejiso dastuurka</a>
    </>
  );
}
