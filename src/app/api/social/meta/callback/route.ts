import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { requireSocialRole } from "@/lib/social/auth";
import { encryptSecret } from "@/lib/social/crypto";
import { exchangeMetaCode, getMetaPages, getMetaUserId } from "@/lib/social/meta";

function dashboardUrl(message: string, isError = false) {
  const key = isError ? "meta_error" : "meta_success";
  return new URL(
    `/admin/social-media?${key}=${encodeURIComponent(message)}`,
    process.env.NEXT_PUBLIC_SITE_URL || "https://xis.so",
  );
}

export async function GET(request: NextRequest) {
  const access = await requireSocialRole(["owner"]);
  if ("error" in access) {
    return NextResponse.redirect(dashboardUrl(String(access.error), true));
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get("xis_meta_oauth_state")?.value;
  cookieStore.delete("xis_meta_oauth_state");
  const state = request.nextUrl.searchParams.get("state");
  const code = request.nextUrl.searchParams.get("code");
  const metaError = request.nextUrl.searchParams.get("error_description");

  if (metaError) {
    return NextResponse.redirect(dashboardUrl(metaError, true));
  }
  if (!state || !expectedState || state !== expectedState || !code) {
    return NextResponse.redirect(
      dashboardUrl("Meta xaqiijintiisa lama hubin. Dib u bilow xiriirka.", true),
    );
  }

  try {
    const userToken = await exchangeMetaCode(code);
    const [pages, externalUserId] = await Promise.all([
      getMetaPages(userToken),
      getMetaUserId(userToken),
    ]);
    if (!pages.length) {
      throw new Error(
        "Akoonkaaga Facebook lagama helin Page aad maamusho.",
      );
    }

    await access.supabase
      .from("social_accounts")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq("platform", "facebook");

    for (const [index, page] of pages.entries()) {
      const { error } = await access.supabase.from("social_accounts").upsert(
        {
          platform: "facebook",
          external_user_id: externalUserId,
          external_account_id: page.id,
          display_name: page.name,
          encrypted_access_token: encryptSecret(page.access_token),
          scopes: page.tasks || [],
          is_active: index === 0,
          connected_by: access.user.id,
          connected_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "platform,external_account_id" },
      );
      if (error) throw error;
    }

    return NextResponse.redirect(
      dashboardUrl(
        pages.length === 1
          ? `${pages[0].name} waa la xiriiriyay.`
          : `${pages.length} Page ayaa la helay; kii koowaad ayaa la doortay.`,
      ),
    );
  } catch (error) {
    return NextResponse.redirect(
      dashboardUrl(
        error instanceof Error ? error.message : "Meta connection wuu fashilmay.",
        true,
      ),
    );
  }
}
