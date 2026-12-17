import { pageMeta } from "@/lib/seo";
import { directoryPublished } from "@/data/site";

export const metadata = {
  ...pageMeta({
  title: "Musharrixiinta XIS",
  description: "Baro musharrixiinta XIS: akhriso taariikh nololeedkooda, jagada ay u tartamayaan iyo barnaamijkooda siyaasadeed.",
  path: "/candidates",
  }),
  ...(directoryPublished.candidates ? {} : { robots: { index: false, follow: true } }),
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
