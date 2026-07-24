import { NextResponse } from "next/server";
import { requireSocialRole } from "@/lib/social/auth";
import { createMetaState, metaLoginUrl } from "@/lib/social/meta";

export async function GET() {
  const access = await requireSocialRole(["owner"]);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  try {
    const state = createMetaState(access.user.id);
    return NextResponse.redirect(metaLoginUrl(state));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Meta connection lama bilaabi karin.";
    return NextResponse.redirect(
      new URL(
        `/admin/social-media?meta_error=${encodeURIComponent(message)}`,
        process.env.NEXT_PUBLIC_SITE_URL || "https://xis.so",
      ),
    );
  }
}
