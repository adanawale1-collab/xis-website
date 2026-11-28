"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in window.navigator &&
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

export function PwaInstall() {
  const pathname = usePathname();
  const isSomali = pathname === "/so" || pathname.startsWith("/so/");
  const isEnglish = !isSomali;
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const environmentFrame = window.requestAnimationFrame(() => {
      setInstalled(isStandalone());
      setIsIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent));
    });
    const capturePrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const markInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", capturePrompt);
    window.addEventListener("appinstalled", markInstalled);
    return () => {
      window.cancelAnimationFrame(environmentFrame);
      window.removeEventListener("beforeinstallprompt", capturePrompt);
      window.removeEventListener("appinstalled", markInstalled);
    };
  }, []);

  if (installed || pathname.startsWith("/admin")) return null;

  const install = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
        setInstallPrompt(null);
      }
      return;
    }
    setShowIosHelp(true);
  };

  const label = isEnglish ? "Install App" : "Ku rakib App-ka";

  return (
    <>
      <button type="button" className="pwa-install-button" onClick={install} aria-label={label}>
        <span aria-hidden="true">↓</span>
        <span>{label}</span>
      </button>
      {(installPrompt || isIos) && (
        <button type="button" className="pwa-install-float" onClick={install}>
          <Image src="/icons/xis-192.png" alt="" width={48} height={48} />
          <span>
            <strong>{isEnglish ? "Install XIS" : "XIS ku rakib mobilka"}</strong>
            <small>{isEnglish ? "Quick access from your home screen" : "Si fudud uga fur shaashadda mobilka"}</small>
          </span>
          <b>{isEnglish ? "Install" : "Rakib"}</b>
        </button>
      )}
      {showIosHelp && (
        <div className="pwa-modal-backdrop" role="presentation" onClick={() => setShowIosHelp(false)}>
          <section className="pwa-modal" role="dialog" aria-modal="true" aria-labelledby="pwa-title" onClick={(event) => event.stopPropagation()}>
            <button className="pwa-modal-close" type="button" onClick={() => setShowIosHelp(false)} aria-label="Close">×</button>
            <Image src="/icons/xis-192.png" alt="XIS" width={96} height={96} />
            <h2 id="pwa-title">{isEnglish ? "Install the XIS app" : "Ku rakib app-ka XIS"}</h2>
            <p>
              {isIos
                ? isEnglish ? "Tap the Share icon in Safari, then choose “Add to Home Screen”." : "Safari ka taabo calaamadda Share, kadib dooro “Add to Home Screen”."
                : isEnglish ? "Open your browser menu and choose “Install app” or “Add to Home screen”." : "Fur menu-ga browser-ka, kadib dooro “Install app” ama “Add to Home screen”."}
            </p>
            <button className="btn btn-primary" type="button" onClick={() => setShowIosHelp(false)}>
              {isEnglish ? "Understood" : "Waan fahmay"}
            </button>
          </section>
        </div>
      )}
    </>
  );
}

export function PwaServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);
  return null;
}
