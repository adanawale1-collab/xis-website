"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  ["/about", "Xisbiga"],
  ["/manifesto", "Aragtida"],
  ["/regions", "Maamul Goboleedyada"],
  ["/candidates", "Musharrixiinta"],
  ["/leadership", "Hoggaanka"],
  ["/elections", "Doorashooyinka"],
  ["/news", "Wararka"],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isEnglish = pathname.startsWith("/en");

  // The administration area has its own navigation and logout control.
  // Hiding the public header prevents a language click from leaving /admin.
  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <div className="topbar">
        <div className="container">
          <span>{isEnglish ? "Unity, strength and real change!" : "Iftiin, Cudud, iyo Isbeddel dhab ah!"}</span>
          <span className="language-switch">
            {isEnglish ? (
              <><Link href="/">Soomaali</Link><strong aria-current="page">English</strong></>
            ) : (
              <><Link href="/en">English</Link><strong aria-current="page">Soomaali</strong></>
            )}
          </span>
        </div>
      </div>
      <div className="navwrap">
        <nav className="container nav">
          <Link href={isEnglish ? "/en" : "/"} className="brand">
            <Image src="/xis-app-icon.png" alt="XIS" width={64} height={64} priority />
            <span>Xisbiga Isbeddel-doonka<small>Soomaaliyeed · XIS</small></span>
          </Link>
          <div className="navlinks">{links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</div>
          <div className="actions">
            <Link className="btn btn-outline" href="/login">Soo gal</Link>
            <Link className="btn btn-primary" href="/join">Ku biir XIS</Link>
          </div>
          <button className="mobile-menu-button" type="button" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Xir menu-ga" : "Fur menu-ga"} onClick={() => setOpen(x => !x)}>
            <span /><span /><span />
          </button>
        </nav>
        {open && <div id="mobile-menu" className="mobile-menu">
          {links.map(([href, label]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
          <div className="mobile-menu-actions">
            <Link className="btn btn-outline" href="/login" onClick={() => setOpen(false)}>Soo gal</Link>
            <Link className="btn btn-primary" href="/join" onClick={() => setOpen(false)}>Ku biir XIS</Link>
          </div>
        </div>}
      </div>
    </>
  );
}

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return <footer><div className="container"><div className="footer-grid"><div><h3>Xisbiga Isbeddel-doonka Soomaaliyeed</h3><p>Urur siyaasadeed casri ah oo mideynaya Soomaalida gudaha iyo dibadda, kuna dhisan cadaalad, sinnaan, aqoon iyo dimuqraadiyad.</p></div><div><h3>Xisbiga</h3><Link href="/about">Nagu saabsan</Link><Link href="/constitution">Dastuurka</Link><Link href="/manifesto">Barnaamijka</Link><Link href="/leadership">Hoggaanka</Link></div><div><h3>Ka qaybgal iyo sharci</h3><Link href="/join">Xubin noqo</Link><Link href="/elections">Doorashooyinka</Link><Link href="/privacy">Siyaasadda xogta</Link><Link href="/terms">Shuruudaha isticmaalka</Link></div></div><div className="copyright">© 2026 Xisbiga Isbeddel-doonka Soomaaliyeed (XIS). Xuquuqdu way dhowran tahay.</div></div></footer>;
}
