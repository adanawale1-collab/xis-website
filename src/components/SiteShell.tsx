"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { PwaInstall } from "@/components/PwaInstall";
import { contactEmails, directoryPublished } from "@/data/site";

const visible = (href: string) =>
  !((href === "/leadership" && !directoryPublished.leadership) || (href === "/candidates" && !directoryPublished.candidates));

const somaliLinks = [
  ["/about", "Xisbiga"],
  ["/manifesto", "Aragtida"],
  ["/regions", "Maamul Goboleedyada"],
  ["/candidates", "Musharrixiinta"],
  ["/leadership", "Hoggaanka"],
  ["/elections", "Doorashooyinka"],
  ["/news", "Wararka"],
  ["/contact", "Nala soo xiriir"],
] as const;

const englishLinks = [
  ["/about", "Party"],
  ["/manifesto", "Vision"],
  ["/regions", "Federal Member States"],
  ["/candidates", "Candidates"],
  ["/leadership", "Leadership"],
  ["/elections", "Elections"],
  ["/news", "News"],
  ["/contact", "Contact"],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isSomali = pathname === "/so" || pathname.startsWith("/so/");
  const isEnglish = !isSomali;
  const links = (isSomali ? somaliLinks : englishLinks).filter(([href]) => visible(href));

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <div className="topbar">
        <div className="container">
          <span>{isEnglish ? "Unity, strength and real change!" : "Iftiin, Cudud, iyo Isbeddel dhab ah!"}</span>
          <span className="language-switch">
            {isEnglish ? (
              <><strong aria-current="page">English</strong><Link href="/so">Soomaali</Link></>
            ) : (
              <><Link href="/">English</Link><strong aria-current="page">Soomaali</strong></>
            )}
          </span>
        </div>
      </div>
      <div className="navwrap">
        <nav className="container nav">
          <Link href={isEnglish ? "/" : "/so"} className="brand">
            <Image src="/xis-app-icon.png" alt="XIS" width={64} height={64} priority />
            <span>
              Xisbiga Isbeddel-doonka
              <small>Soomaaliyeed · XIS</small>
            </span>
          </Link>
          <div className="navlinks">
            {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
          </div>
          <div className="actions">
            <PwaInstall />
            <Link className="btn btn-outline" href="/login">{isEnglish ? "Sign in" : "Soo gal"}</Link>
            <Link className="btn btn-primary" href="/join">{isEnglish ? "Join XIS" : "Ku biir XIS"}</Link>
          </div>
          <button
            className="mobile-menu-button"
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? (isEnglish ? "Close menu" : "Xir menu-ga") : (isEnglish ? "Open menu" : "Fur menu-ga")}
            onClick={() => setOpen((value) => !value)}
          >
            <span /><span /><span />
          </button>
        </nav>
        {open && (
          <div id="mobile-menu" className="mobile-menu">
            {links.map(([href, label]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
            <div className="mobile-menu-actions">
              <Link className="btn btn-outline" href="/login" onClick={() => setOpen(false)}>{isEnglish ? "Sign in" : "Soo gal"}</Link>
              <Link className="btn btn-primary" href="/join" onClick={() => setOpen(false)}>{isEnglish ? "Join XIS" : "Ku biir XIS"}</Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  const isSomali = pathname === "/so" || pathname.startsWith("/so/");

  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="footer-title">Xisbiga Isbeddel-doonka Soomaaliyeed</p>
            <p>{isSomali ? "Urur siyaasadeed casri ah oo mideynaya Soomaalida gudaha iyo dibadda, kuna dhisan cadaalad, sinnaan, aqoon iyo dimuqraadiyad." : "A modern political movement uniting Somalis at home and abroad, founded on justice, equality, knowledge and democracy."}</p>
          </div>
          <div>
            <p className="footer-title">{isSomali ? "Xisbiga" : "Party"}</p>
            <Link href="/about">{isSomali ? "Nagu saabsan" : "About us"}</Link>
            <Link href="/constitution">{isSomali ? "Dastuurka" : "Constitution"}</Link>
            <Link href="/manifesto">{isSomali ? "Barnaamijka" : "Manifesto"}</Link>
            <Link href="/documents">{isSomali ? "Dukumentiyada" : "Documents"}</Link>
            <Link href="/guides">{isSomali ? "Hagitaanka website-ka" : "Website guides"}</Link>
            {directoryPublished.leadership && <Link href="/leadership">{isSomali ? "Hoggaanka" : "Leadership"}</Link>}
          </div>
          <div>
            <p className="footer-title">{isSomali ? "Ka qaybgal iyo sharci" : "Participate and legal"}</p>
            <Link href="/join">{isSomali ? "Xubin noqo" : "Become a member"}</Link>
            <Link href="/elections">{isSomali ? "Doorashooyinka" : "Elections"}</Link>
            <Link href="/privacy">{isSomali ? "Siyaasadda xogta" : "Privacy policy"}</Link>
            <Link href="/delete-account">{isSomali ? "Tirtir akoonka" : "Delete account"}</Link>
            <Link href="/terms">{isSomali ? "Shuruudaha isticmaalka" : "Terms of use"}</Link>
          </div>
          <div>
            <p className="footer-title">{isSomali ? "Nala soo xiriir" : "Contact"}</p>
            <Link href="/contact">{isSomali ? "Bogga xiriirka" : "Contact page"}</Link>
            <a href={`mailto:${contactEmails.general}`}>{contactEmails.general}</a>
            <a href={`mailto:${contactEmails.support}`}>{contactEmails.support}</a>
            <span>Muqdisho, Soomaaliya</span>
          </div>
        </div>
        <div className="copyright">© 2026 Xisbiga Isbeddel-doonka Soomaaliyeed (XIS). {isSomali ? "Xuquuqdu way dhowran tahay." : "All rights reserved."}</div>
      </div>
    </footer>
  );
}
