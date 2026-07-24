import { NextRequest, NextResponse } from "next/server";
import {
  rejectCrossSiteMutation,
  requireSocialRole,
} from "@/lib/social/auth";

export async function POST(request: NextRequest) {
  const crossSite = rejectCrossSiteMutation(request);
  if (crossSite) return crossSite;
  const access = await requireSocialRole(["owner"]);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }
  const { error } = await access.supabase
    .from("social_accounts")
    .delete()
    .eq("platform", "facebook");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
