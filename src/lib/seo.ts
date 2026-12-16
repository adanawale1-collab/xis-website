import type { Metadata } from "next";

export const SITE_URL = "https://xis.so";
export const OG_IMAGES = [{ url: "/xis-app-icon.png", width: 1254, height: 1254, alt: "XIS" }];

/** Prefer complete sentences; fallback keeps words without manufacturing an ellipsis. */
export function clip(text: string, max = 155) {
 const t=text.replace(/\s+/g,' ').trim();if(t.length<=max)return t;
 let complete='';for(const sentence of t.match(/[^.!?]+[.!?](?:\s|$)/g)||[]){const next=(complete+' '+sentence.trim()).trim();if(next.length>max)break;complete=next;}if(complete)return complete;
 const boundary=t.lastIndexOf(' ',max);return t.slice(0,boundary>0?boundary:max).replace(/[,;:\s]+$/,'');
}

/** Per-page metadata: own title/description, canonical URL and full Open Graph (page openGraph replaces the layout's). */
export function pageMeta({ title, description, path, absolute = false, locale = "so_SO", languages, index = true }: {
  title: string; description: string; path: string; absolute?: boolean; locale?: string;
  languages?: Record<string, string>; index?: boolean;
}): Metadata {
  const desc = clip(description);
  return {
    title: absolute ? { absolute: title } : title,
    description: desc,
    alternates: { canonical: path, ...(languages ? { languages } : {}) },
    openGraph: { type: "website", siteName: "XIS", url: path, title, description: desc, images: OG_IMAGES, locale },
    twitter: { card: "summary", title, description: desc },
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}
