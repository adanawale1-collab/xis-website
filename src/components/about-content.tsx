import Link from "next/link";
import { contactEmails } from "@/data/site";

export function AboutContent() {
  return (
    <div lang="so">
      <h2>Magaca iyo macluumaadka guud</h2>
      <p>
        Magaca boggan lagu isticmaalo waa Xisbiga Isbeddel-doonka Soomaaliyeed,
        oo loo soo gaabiyo XIS. Magaca Ingiriisiga ee website-ka ku qoran waa
        Somali Reform Party. Xarunta dhexe waxaa bogga xiriirka looga
        diiwaangeliyay Muqdisho, Soomaaliya. Qaybtani waxay isku xiraysaa
        macluumaadka guud iyo meelaha laga helo diiwaannada dadweynaha ee
        website-ka.
      </p>
      <h2>Halkee laga helaa qoraallada aasaasiga ah?</h2>
      <p>
        <Link href="/manifesto">Bogga barnaamijka</Link> wuxuu soo bandhigayaa
        aragtida ku qoran website-ka;{" "}
        <Link href="/constitution">bogga dastuurka</Link> wuxuu leeyahay qoraal
        ku saabsan xeerarka aasaasiga ah.{" "}
        <Link href="/documents">Maktabadda dukumentiyada</Link> ayaa ah meesha
        laga raadiyo faylasha dadweynaha ee la daabacay. Marka aad qoraal
        tixraacayso, kala saar bog kooban, faylka asalka ah iyo faallo laga
        sameeyay.
      </p>
      <h2>Gobollada, laamaha iyo hoggaanka</h2>
      <p>
        <Link href="/regions">Liiska gobollada iyo laamaha</Link> iyo{" "}
        <Link href="/leadership">bogga hoggaanka</Link> waxay muujiyaan
        diiwaannada loo daabacay dadweynaha. Magac gobol oo liiska ku jira
        keligiis ma xaqiijinayo cinwaan xafiis ama magaca masuul. Sidoo kale,
        liis hoggaan oo madhan ma caddeeyo in doorasho dhacday ama aanay dhicin;
        wuxuu tilmaamayaa xogta waqtigaas bogga ka muuqata.
      </p>
      <h2>Hubinta xogta aad akhrinayso</h2>
      <p>
        Ka eeg cinwaanka, taariikhda iyo isha qoraalka aad adeegsanayso. Haddii
        dukumenti aanu lahayn taariikh ama lambarka nooca, xogtaas ha qiyaasin.{" "}
        <Link href="/guides/helidda-dukumentiyada-dadweynaha">
          Hagitaanka dukumentiyada
        </Link>{" "}
        wuxuu sharxayaa sida loo hayo tixraac dib loo hubin karo iyo waxa la
        sameeyo haddii link aanu furmayn.
      </p>
      <h2>Xiriir iyo sixid</h2>
      <p>
        Xiriirka guud waa{" "}
        <a href={`mailto:${contactEmails.general}`}>{contactEmails.general}</a>;
        taageerada website-kana waa{" "}
        <a href={`mailto:${contactEmails.support}`}>{contactEmails.support}</a>.
        Su’aashaada ku dar URL-ka iyo magaca diiwaanka aad ka hadlayso. Ha soo
        dirin password, OTP ama xog qof kale leeyahay. Faahfaahin dheeraad ah
        waxaad ka heli kartaa <Link href="/contact">bogga xiriirka</Link>.
      </p>
    </div>
  );
}
