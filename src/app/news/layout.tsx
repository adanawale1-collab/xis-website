import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Wararka iyo bayaannada XIS",
  description: "La soco hawlaha, go'aannada iyo war-saxaafadeedyada rasmiga ah ee Xisbiga Isbeddel-doonka Soomaaliyeed (XIS).",
  path: "/news",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
