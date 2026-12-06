import Link from "next/link";
import { contactEmails } from "@/data/site";

export function DirectoryHelp({ kind }: { kind: "candidates" | "news" }) {
  return (
    <section>
      <div className="container prose">
        {kind === "candidates" ? (
          <>
            <h2>Sida loo akhriyo diiwaanka musharraxa</h2>
            <p>
              Diiwaan kasta wuxuu soo bandhigi karaa magaca, jagada, gobolka,
              taariikh nololeedka iyo qoraalka barnaamijka ee la daabacay. Sawir
              ama muuqaal wuxuu muuqdaa keliya haddii diiwaanka lagu daray. Xog
              aan muuqan ha ka soo qaadan in la xaqiijiyay. Magac ku jira boggan
              iyo magac ku jira bogga hoggaanku waxay ka tirsan yihiin laba liis
              oo kala duwan.
            </p>
            <h2>Hubi qoraalka iyo isha</h2>
            <p>
              Marka aad tixraacayso diiwaan, qor magaca sida uu u muuqdo, jagada
              la qoray iyo URL-ka boggan. Qoraalka barnaamijka ka akhri qaybta
              “Akhri barnaamijka” marka ay jirto. Link muuqaal oo dibadda ah
              wuxuu kuu furayaa website kale; ka hubi meesha aad u gudbayso ka
              hor intaadan gelin xog gaar ah.
            </p>
            <h2>Liiska iyo xogta doorashooyinka</h2>
            <p>
              Boggan waa meel lagu akhriyo diiwaannada dadweynaha. Liis madhan
              keligiis ma caddaynayo in diiwaangelin furan tahay, in doorasho la
              qabtay ama in natiijo la shaaciyay. Xogta dhacdooyinka ka raadi{" "}
              <Link href="/news">wararka</Link> iyo{" "}
              <Link href="/documents">dukumentiyada la daabacay</Link>.
              Tilmaamaha adeegga ka eeg{" "}
              <Link href="/elections">bogga doorashooyinka</Link>.
            </p>
            <h2>Su’aal ama sixid</h2>
            <p>
              Haddii magaca, jagada ama link la daabacay u baahan yahay hubin,
              isticmaal <Link href="/contact">bogga xiriirka</Link>. Ku dar
              magaca diiwaanka iyo meesha qaladku ka muuqdo. Ha soo dirin
              password, OTP ama dukumenti aqoonsi oo qof kale leeyahay. Ha u
              qaadan in xog la soo sheegay la ansixiyay ilaa sixid la daabaco.
            </p>
          </>
        ) : (
          <>
            <h2>Sida loo akhriyo war la daabacay</h2>
            <p>
              Qoraal kasta wuxuu leeyahay cinwaan, waxaana la socon kara
              taariikh, sawir iyo hordhac kooban. Qaybta “Akhri warka oo dhan”
              waxay furaysaa qoraalka dheeraadka ah marka uu jiro. Ka akhri
              qoraalka oo dhan ka hor intaadan jumlad ka soo xigan; hordhacu
              wuxuu koobayaa qayb ka mid ah waxa la daabacay.
            </p>
            <h2>Taariikhda iyo tixraaca</h2>
            <p>
              Marka taariikh la hayo, waxaa loo soo bandhigaa maalinta, bisha
              iyo sannadka iyadoo la adeegsanayo waqtiga UTC. Taariikh aan
              muuqan ha qiyaasin. Marka aad wadaagayso war, hay cinwaanka saxda
              ah, taariikhda muuqata iyo URL-ka website-ka. Tani waxay qofka
              kale ka caawinaysaa inuu helo qoraalka aad ka hadlayso.
            </p>
            <h2>War, dukumenti iyo diiwaan</h2>
            <p>
              War la daabacay iyo fayl rasmi ah waa laba ilood oo kala duwan.
              Haddii qoraalku tixraacayo fayl, ka raadi{" "}
              <Link href="/documents">maktabadda dukumentiyada</Link> oo hubi
              cinwaankiisa iyo noociisa. Xogta dadka ka eeg{" "}
              <Link href="/leadership">bogga hoggaanka</Link> ama{" "}
              <Link href="/candidates">bogga musharrixiinta</Link>, adigoo
              ilaalinaya farqiga u dhexeeya diiwaannadaas.
            </p>
            <h2>Haddii wax maqan yihiin</h2>
            <p>
              Liis aan war ku jirin wuxuu tilmaamayaa waxa website-ka hadda lagu
              daabacay. Ma caddaynayo in dhacdo aanay dhicin. Haddii cinwaan,
              taariikh ama link u baahan yahay sixid, u gudbi{" "}
              <Link href="/contact">xiriirka website-ka</Link> adigoo wata
              URL-ka iyo faahfaahinta muuqata. Ka fogow dirista xog gaar ah oo
              aan su’aasha looga baahnayn.
            </p>
          </>
        )}
      </div>
    </section>
  );
}

export function ContactHelp() {
  return (
    <>
      <h2>Dooro halka aad su’aasha u dirayso</h2>
      <p>
        Su’aalaha guud ee ku saabsan macluumaadka website-ka u dir{" "}
        <a href={`mailto:${contactEmails.general}`}>{contactEmails.general}</a>.
        Ciladaha farsamo, bog aan furmayn ama link jaban u dir{" "}
        <a href={`mailto:${contactEmails.support}`}>{contactEmails.support}</a>.
        Labadan cinwaan waa xiriirrada dadweynaha ee lagu daabacay website-ka;
        boggani ma bixiyo telefoon, saacado xafiis ama cinwaan waddo oo la
        xaqiijiyay.
      </p>
      <h2>Waxa aad ku dari karto farriinta</h2>
      <p>
        Qor cinwaan kooban oo qeexaya su’aasha. Ku dar URL-ka bogga, waxa aad
        filaysay iyo waxa dhab ahaan dhacay. Haddii ciladdu ku xiran tahay
        telefoon ama browser gaar ah, sheeg nooca qalabka iyo browser-ka. Haddii
        aad lifaaqayso sawir shaashad, ka qari magacyada, email-lada iyo xogta
        gaarka ah ee aan loo baahnayn.
      </p>
      <h2>Ilaali xogtaada</h2>
      <p>
        Ha ku dirin email password, OTP, xog lacag-bixin ama dukumenti aqoonsi
        oo aan si gaar ah lagaa dalban. Su’aal guud uma baahna xogta qof kale.
        Faahfaahinta habaynta xogta ka akhri{" "}
        <Link href="/privacy">siyaasadda ilaalinta xogta</Link>; codsiyada
        tirtiridda akoonkana ka eeg{" "}
        <Link href="/delete-account">hagitaanka tirtiridda</Link>.
      </p>
      <h2>Hubi ilaha la daabacay</h2>
      <p>
        Ka hor intaadan farriin dirin, waxaad ka raadin kartaa{" "}
        <Link href="/documents">dukumentiyada</Link>,{" "}
        <Link href="/regions">gobollada iyo laamaha</Link> ama{" "}
        <Link href="/news">wararka</Link>. Haddii xogtu maqan tahay, sheeg waxa
        aad raadisay. Ha qiyaasin magaca masuul ama meel xafiis. Boggu ma
        ballanqaadayo waqti jawaab; keydso nuqulka farriintaada si aad mar dambe
        ugu tixraacdo.
      </p>
    </>
  );
}
