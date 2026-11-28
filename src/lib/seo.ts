import type { Metadata } from "next";

export const SITE_URL = "https://xis.so";
export const OG_IMAGES = [{ url: "/xis-app-icon.png", width: 1254, height: 1254, alt: "XIS" }];

/** Clip text to a search-snippet length at a word boundary. */
export function clip(text: string, max = 155) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return t.slice(0, t.lastIndexOf(" ", max - 1)).replace(/[,.;:\s]+$/, "") + "…";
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
