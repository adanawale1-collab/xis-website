import Link from "next/link";
import Image from "next/image";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "XIS — Somali Reform Party | Xisbiga Isbeddel-doonka",
  absolute: true,
  description: "The Somali Reform Party (XIS) is a modern, democratic and inclusive movement open to Somalis in every country. Somalis aged 15 and over can join as members.",
  path: "/",
  locale: "en_GB",
  languages: { en: "/", so: "/so", "x-default": "/" },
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
    <main>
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
        <div className="container cta">
          <div><h2>Explore XIS</h2><p>View candidates, leadership, branches, documents and election results.</p></div>
          <div className="hero-actions">
            <Link className="btn btn-primary" href="/candidates">Candidates</Link>
            <Link className="btn btn-outline" href="/leadership">Leadership</Link>
            <Link className="btn btn-outline" href="/elections">Elections</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
