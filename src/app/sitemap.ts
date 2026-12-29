import type { MetadataRoute } from "next";
import {weeklyGuides} from "./guides/feed";
export const dynamic="force-dynamic";
import { SITE_URL } from "@/lib/seo";
import { directoryPublished } from "@/data/site";

const ROUTES: [string, number, MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
  ["/guides", 0.6, "monthly"], ["/guides/wax-ka-beddelka-xeerka-doorashooyinka-2026", 0.6, "monthly"], ["/guides/helidda-dukumentiyada-dadweynaha", 0.6, "monthly"], ["/guides/kala-garashada-bogga-iyo-dukumentiga", 0.6, "monthly"], ["/guides/hubinta-taariikhda-dukumentiga", 0.6, "monthly"], ["/guides/soo-sheegidda-link-jaban", 0.6, "monthly"],
  ["/", 1, "weekly"], ["/en", 0.9, "weekly"], ["/about", 0.8, "monthly"], ["/manifesto", 0.8, "monthly"],
  ["/constitution", 0.7, "monthly"], ["/regions", 0.7, "monthly"], ["/candidates", 0.7, "weekly"],
  ["/leadership", 0.7, "monthly"], ["/elections", 0.7, "weekly"], ["/news", 0.8, "daily"],
  ["/documents", 0.6, "monthly"], ["/join", 0.9, "monthly"], ["/contact", 0.6, "monthly"],
  ["/privacy", 0.3, "yearly"], ["/terms", 0.3, "yearly"],
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
 const weekly=await weeklyGuides();
 const allRoutes:typeof ROUTES=[...ROUTES,...weekly.filter(a=>!ROUTES.some(([p])=>p==="/guides/"+a.slug)).map(a=>["/guides/"+a.slug,0.6,"monthly"] as typeof ROUTES[number])];
  return allRoutes.filter(([path]) => !((path === "/leadership" && !directoryPublished.leadership) || (path === "/candidates" && !directoryPublished.candidates))).map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, lastModified: new Date(), changeFrequency, priority }));
}
