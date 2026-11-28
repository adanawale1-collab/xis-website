import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Dukumentiyada rasmiga ah ee XIS",
  description: "Maktabadda XIS: dastuurka, barnaamijka siyaasadeed, xeerarka doorashada iyo warbixinnada dadweynaha ee Xisbiga Isbeddel-doonka Soomaaliyeed.",
  path: "/documents",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
