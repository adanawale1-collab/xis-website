import { publicDescriptions } from "@/lib/public-descriptions";
import Link from "next/link";
import Image from "next/image";
import { pageMeta } from "@/lib/seo";
import { directoryPublished } from "@/data/site";

export const metadata = pageMeta({
  title: "XIS — Somali Reform Party | Xisbiga Isbeddel-doonka",
  absolute: true,
  description: publicDescriptions.home,
  path: "/en",
  locale: "en_GB",
  languages: { so: "/", en: "/en", "x-default": "/" },
});

const regions = [
  "Banaadir",
  "Galmudug",
  "Puntland",
  "Jubbaland",
  "Hirshabelle",
  "South West State",
  "North East State",
];

export default function Home() {
  return (
    <main lang="en">
      <div className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">Unity · Justice · Real change</div>
            <h1>Real change starts with you.</h1>
            <p>
              The Somali Reform Party (XIS) is a modern, democratic and
              inclusive movement open to Somalis in every country.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" href="/join">Become a member</Link>
              <Link className="btn btn-outline" href="/login">Member sign in</Link>
            </div>
          </div>
          <div className="seal-frame">
            <Image className="seal" src="/xis-app-icon.png" alt="XIS logo" width={1254} height={1254} priority />
          </div>
        </div>
      </div>
      <section>
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Vision and mission</div>
            <h2>A fair, united and prosperous Somalia.</h2>
            <p>We work for accountable government, equal citizenship, independent justice, jobs, quality education, technology and meaningful participation by youth, women and the diaspora.</p>
          </div>
          <div className="cards">
            <article className="card"><h3>Membership</h3><p>Somalis aged 15 and over may join from anywhere in the world through secure digital registration.</p></article>
            <article className="card"><h3>Internal democracy</h3><p>Verified members elect party leaders and candidates under one-member-one-vote rules.</p></article>
            <article className="card"><h3>Transparency</h3><p>Public schedules, turnout and certified results support accountability.</p></article>
            <article className="card"><h3>Security</h3><p>Role-based access, audit logs, anonymous ballots and one-time codes protect voting.</p></article>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="container">
          <div className="section-head"><div className="eyebrow">Federal member states</div><h2>Connected across Somalia and the diaspora</h2></div>
          <div className="region-grid">{regions.map((region) => <div className="region" key={region}>{region}</div>)}</div>
        </div>
      </section>
      <section>
        <div className="container">
          <div className="section-head"><div className="eyebrow">How the party works</div><h2>Open membership and member-led selection</h2><p>These points summarise the party&apos;s published constitution and political programme, available in Somali on the documents page.</p></div>
          <div className="cards">
            <article className="card"><h3>Registration</h3><p>Members register through the official website with their full name, phone number, email address, age and current location. The headquarters is in Mogadishu, with regional, district and diaspora offices provided for in the constitution.</p></article>
            <article className="card"><h3>Who votes in what</h3><p>All verified members vote for party leadership. Members in a constituency take part in selecting its parliamentary candidates, and members born in or living in a region vote for its regional bodies.</p></article>
            <article className="card"><h3>No clan or money selection</h3><p>The programme rejects candidate selection based on clan or financial influence. Candidates are chosen through online primaries in which registered members participate directly.</p></article>
            <article className="card"><h3>Four programme pillars</h3><p>Youth empowerment, economic reform, education and technology, and diaspora participation, including a bilingual Somali and English website for taking part online.</p></article>
          </div>
          <p>Read the <Link href="/constitution">constitution</Link>, the <Link href="/manifesto">political programme</Link> and the <Link href="/guides">guides</Link>, or download the original files from <Link href="/documents">documents</Link>.</p>
        </div>
      </section>
      <section>
        <div className="container cta">
          <div><h2>Explore XIS</h2><p>Read the party documents, see the federal member state branches and follow internal elections.</p></div>
          <div className="hero-actions">
            {directoryPublished.candidates ? <Link className="btn btn-primary" href="/candidates">Candidates</Link> : <Link className="btn btn-primary" href="/documents">Documents</Link>}
            {directoryPublished.leadership ? <Link className="btn btn-outline" href="/leadership">Leadership</Link> : <Link className="btn btn-outline" href="/regions">Branches</Link>}
            <Link className="btn btn-outline" href="/elections">Elections</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
