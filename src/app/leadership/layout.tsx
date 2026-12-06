import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Hoggaanka XIS",
  description:
    "Xogta hoggaanka XIS ee loo daabacay dadweynaha: magacyo, xilal iyo taariikh nololeed marka diiwaannada la soo bandhigo.",
  path: "/leadership",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
