import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Maamul goboleedyada iyo laamaha XIS",
  description: "Maamul goboleedyada iyo laamaha dibadda ee Xisbiga Isbeddel-doonka Soomaaliyeed (XIS). XIS wuxuu u furan yahay Soomaalida waddan kasta oo ay joogaan.",
  path: "/regions",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
