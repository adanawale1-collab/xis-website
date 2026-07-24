import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireSocialRole } from "@/lib/social/auth";
import { metaLoginUrl } from "@/lib/social/meta";

export async function GET() {
  const access = await requireSocialRole(["owner"]);
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  try {
    const state = randomBytes(32).toString("base64url");
    const cookieStore = await cookies();
    cookieStore.set("xis_meta_oauth_state", state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 10 * 60,
    });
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
