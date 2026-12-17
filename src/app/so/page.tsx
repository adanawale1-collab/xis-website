import Link from "next/link";
import Image from "next/image";
import { pillars, regions, stats } from "@/data/site";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "XIS — Xisbiga Isbeddel-doonka Soomaaliyeed",
  absolute: true,
  description: "Ku biir dhaqdhaqaaq Soomaaliyeed oo casri ah, hufan, kana shaqaynaya in qof kasta codkiisu yeesho awood dhab ah—gudaha dalka iyo qurba-joogtaba.",
  path: "/so",
  languages: { en: "/", so: "/so", "x-default": "/" },
});

export default function SomaliHome() {
  return (
    <main>
      <div className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">Awoodda dhalinyarada · Mustaqbalka dalka</div>
            <h1>Isbeddelku adiga ayuu kaa bilaabmaa.</h1>
            <p>
              Ku biir dhaqdhaqaaq Soomaaliyeed oo casri ah, hufan, kana
              shaqaynaya in qof kasta codkiisu yeesho awood dhab ah—gudaha
              dalka iyo qurba-joogtaba.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" href="/join">Xubin noqo</Link>
              <Link className="btn btn-outline" href="/manifesto">Akhri barnaamijka</Link>
            </div>
          </div>
          <div className="seal-frame">
            <Image className="seal" src="/xis-app-icon.png" alt="Astaanta XIS" width={1254} height={1254} priority />
          </div>
        </div>
      </div>
      <div className="container stats">
        {stats.map((stat) => <div className="stat" key={stat.label}><strong>{stat.value}</strong><span>{stat.label}</span></div>)}
      </div>
      <section>
        <div className="container">
          <div className="section-head"><div className="eyebrow">Tiirarka isbeddelka</div><h2>Qorshe ku dhisan fursad, aqoon iyo caddaalad</h2><p>Waxaan siyaasadda ka dhigaynaa adeeg dadweyne oo natiijo la cabbiri karo leh.</p></div>
          <div className="cards">{pillars.map((pillar) => <article className="card" key={pillar.icon}><span className="number">{pillar.icon}</span><h3>{pillar.title}</h3><p>{pillar.body}</p></article>)}</div>
        </div>
      </section>
      <section className="band"><div className="container"><div className="section-head"><div className="eyebrow">Laamaha XIS</div><h2>Hal xisbi, 7 Maamul Goboleed</h2></div><div className="region-grid">{regions.map((region) => <div className="region" key={region}>{region}</div>)}</div></div></section>
      <section>
        <div className="container">
          <div className="section-head"><div className="eyebrow">Sida XIS u shaqeeyo</div><h2>Xubinnimo furan iyo doorashooyin gudaha oo hufan</h2><p>Qodobbadan waxaa laga soo qaatay dastuurka iyo barnaamijka siyaasadeed ee rasmiga ah ee xisbiga.</p></div>
          <div className="cards">
            <article className="card"><h3>Xubinnimo meel kasta</h3><p>Soomaali kasta oo gaaray 15 sano wuxuu xubin ku noqon karaa mareegta rasmiga ah, meel kasta oo uu dunida ka joogo. Is-diiwaangelintu waxay u baahan tahay magaca buuxa, taleefanka, email-ka, da&apos;da iyo goobta uu deggan yahay.</p></article>
            <article className="card"><h3>Doorashooyin online ah</h3><p>Hoggaanka xisbiga waxaa doorta xubnaha xaqiijisan. Is-reeb-reebka xildhibaannada waxaa ka codeeya xubnaha deegaanka, maamulada gobolladana xubnaha u dhashay ama deggan gobolka.</p></article>
            <article className="card"><h3>Cod la xaqiijiyay</h3><p>Codayn kasta waxaa lagu xaqiijiyaa kood hal mar ah (OTP) oo loo diro taleefanka ama email-ka xubinta, si loo ilaaliyo hufnaanta doorashada.</p></article>
            <article className="card"><h3>Qabiil iyo lacag la&apos;aan</h3><p>Barnaamijka XIS wuxuu diidayaa xulasho ku dhisan qabiil ama saamaynta lacagta. Musharrixiinta waxaa lagu soo xulaa is-reeb-reeb ay xubnuhu si toos ah uga qayb galaan.</p></article>
          </div>
          <p>Akhri <Link href="/constitution">dastuurka</Link>, <Link href="/manifesto">barnaamijka siyaasadeed</Link> iyo <Link href="/guides">hagitaannada</Link>, ama eeg <Link href="/elections">doorashooyinka gudaha</Link>.</p>
        </div>
      </section>
      <section><div className="container"><div className="cta"><div><h2>Noqo qayb ka mid ah isbeddelka</h2><p>Xubin kasta wuxuu xaq u leeyahay ka-qaybgal, cod iyo fursad hoggaamineed.</p></div><Link className="btn" style={{ background: "white", color: "#087fba" }} href="/join">Is-diiwaangeli hadda</Link></div></div></section>
    </main>
  );
}
