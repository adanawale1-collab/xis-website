"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isEnglishPath } from "@/data/site";

const ID = "G-5KLWGGP6DM";
const HOSTS = ["xis.so","www.xis.so"];
const PUBLIC_PATHS = ["/","/en","/about","/manifesto","/constitution","/regions","/news","/documents","/privacy","/terms","/guides","/guides/wax-ka-beddelka-xeerka-doorashooyinka-2026","/guides/helidda-dukumentiyada-dadweynaha","/guides/kala-garashada-bogga-iyo-dukumentiga","/guides/hubinta-taariikhda-dukumentiga","/guides/soo-sheegidda-link-jaban"];
const KEY = "site-analytics-consent-v1";
type Choice = "accepted" | "rejected";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("analytics-consent-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("analytics-consent-change", callback);
  };
}
let memoryChoice: string | null = null;
function snapshot() {
  let raw = memoryChoice;
  try { raw = localStorage.getItem(KEY) || memoryChoice; } catch { /* Use the in-memory choice. */ }
  try {
    const saved = JSON.parse(raw || "null");
    return saved && saved.expires > Date.now() && ["accepted", "rejected"].includes(saved.choice) ? saved.choice as Choice : "";
  } catch { return ""; }
}
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};

export default function AnalyticsConsent() {
  const pathname = usePathname() || "/";
  const savedChoice = useSyncExternalStore(subscribe, snapshot, () => undefined);
  const ready = savedChoice !== undefined;
  const choice = savedChoice || null;
  const [editing, setEditing] = useState(false);
  const publicPage = PUBLIC_PATHS.includes(pathname.replace(/\/$/, "") || "/");

  useEffect(() => {
    const w = window as unknown as AnalyticsWindow;
    w[`ga-disable-${ID}`] = true;
    if (!ready || choice !== "accepted" || !publicPage || !HOSTS.includes(location.hostname)) return;
    w[`ga-disable-${ID}`] = false;
    w.dataLayer ||= [];
    // Google processes the standard gtag arguments queue.
    // eslint-disable-next-line prefer-rest-params
    w.gtag ||= function () { w.dataLayer!.push(arguments); };
    const tag = w.gtag;
    tag("consent", "default", {
      analytics_storage: "granted", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied",
    });
    tag("js", new Date());
    // Never send query strings, fragments, account details or incoming referrer URLs.
    tag("config", ID, {
      send_page_view: false, allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + pathname, page_title: pathname,
      page_referrer: "", ignore_referrer: true,
    });
    tag("event", "page_view", {
      send_to: ID, page_location: location.origin + pathname,
      page_title: pathname, page_referrer: "",
    });
    if (!document.getElementById("site-google-analytics")) {
      const script = document.createElement("script");
      script.id = "site-google-analytics";
      script.async = true;
      script.referrerPolicy = "no-referrer";
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
      document.head.appendChild(script);
    }
    return () => { w[`ga-disable-${ID}`] = true; };
  }, [choice, ready, publicPage, pathname]);

  function choose(next: Choice) {
    const w = window as unknown as AnalyticsWindow;
    if (next === "rejected") {
      w[`ga-disable-${ID}`] = true;
      // Clear existing first-party GA cookies on withdrawal.
      for (const cookie of document.cookie.split(";")) {
        const name = cookie.trim().split("=")[0];
        if (!/^_ga(?:_|$)/.test(name)) continue;
        const domains = ["", location.hostname, "." + HOSTS[0].replace(/^www\./, "")];
        for (const domain of domains) {
          document.cookie = name + "=; Max-Age=0; Path=/" + (domain ? "; Domain=" + domain : "") + "; SameSite=Lax; Secure";
        }
      }
    }
    memoryChoice = JSON.stringify({ choice: next, expires: Date.now() + 180 * 86400000 });
    try {
      localStorage.setItem(KEY, memoryChoice);
    } catch { /* The choice still applies to this page. */ }
    window.dispatchEvent(new Event("analytics-consent-change"));
    setEditing(false);
  }

  if (!ready || !publicPage) return null;
  const en = isEnglishPath(pathname);
  const button = { border: "1px solid #64748b", borderRadius: 6, padding: "8px 12px", cursor: "pointer", background: "#fff", color: "#0f172a", font: "inherit" };
  return <>
    {(choice === null || editing) ? <section role="region" aria-label={en ? "Analytics preferences" : "Doorashada analytics-ka"} style={{ position: "fixed", bottom: 12, left: 12, right: 12, margin: "auto", maxWidth: 620, zIndex: 9999, padding: 16, borderRadius: 10, background: "#fff", color: "#0f172a", border: "1px solid #64748b", boxShadow: "0 4px 24px #0002", fontSize: 14 }}>
      <p style={{ margin: "0 0 12px" }}>{en ? "Allow Google Analytics cookies to measure visits to our public pages? This is optional. You can change your choice at any time." : "Ma oggoshahay cookies-ka Google Analytics si aan u cabbirno booqashooyinka boggaga dadweynaha? Waa ikhtiyaari. Doorashadaada mar kasta waad beddeli kartaa."}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="button" style={button} onClick={() => choose("accepted")}>{en ? "Allow analytics" : "Oggolow"}</button>
        <button type="button" style={button} onClick={() => choose("rejected")}>{en ? "Reject analytics" : "Diid"}</button>
        <Link href="/privacy" style={{ color: "#164e63", alignSelf: "center" }}>{en ? "Privacy policy" : "Siyaasadda xogta"}</Link>
      </div>
    </section> : <button type="button" style={{ ...button, position: "fixed", bottom: 8, left: 8, zIndex: 9998, fontSize: 12 }} onClick={() => setEditing(true)}>{en ? "Analytics preferences" : "Doorashada analytics-ka"}</button>}
  </>;
}

