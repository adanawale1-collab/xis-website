import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Doorashooyinka gudaha ee XIS",
  description: "Doorashooyinka gudaha ee XIS: natiijooyin hufan oo la xaqiijin karo. Inta doorashadu socoto waxaa la muujin karaa turnout-ka.",
  path: "/elections",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
