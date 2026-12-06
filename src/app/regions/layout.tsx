import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Gobollada iyo laamaha XIS",
  description:
    "Diiwaannada gobollada iyo laamaha XIS ee la daabacay, faahfaahinta la heli karo iyo sida loo weydiiyo xog ama sixid.",
  path: "/regions",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
