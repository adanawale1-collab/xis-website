import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Hoggaanka XIS",
  description: "Baro hoggaanka rasmiga ah ee Xisbiga Isbeddel-doonka Soomaaliyeed (XIS), oo lagu doortay codka xubnaha si hufan.",
  path: "/leadership",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
