import { redirect } from "next/navigation";
import { requireSocialRole } from "@/lib/social/auth";
import { SocialMediaDashboard } from "./SocialMediaDashboard";
import "./social-media.css";

export const metadata = {
  title: "AI Social Media",
  description: "Maamulka qoraallada Facebook iyo website-ka XIS.",
};

export default async function SocialMediaPage() {
  const access = await requireSocialRole();
  if ("error" in access) {
    if (access.status === 401) redirect("/login?next=/admin/social-media");
    redirect("/admin");
  }

  return (
    <SocialMediaDashboard
      initialRole={access.role}
      initialName={access.fullName}
    />
  );
}
