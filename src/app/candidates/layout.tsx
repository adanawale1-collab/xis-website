import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Musharrixiinta XIS",
  description: "Baro musharrixiinta XIS: akhriso taariikh nololeedkooda, jagada ay u tartamayaan iyo barnaamijkooda siyaasadeed.",
  path: "/candidates",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
