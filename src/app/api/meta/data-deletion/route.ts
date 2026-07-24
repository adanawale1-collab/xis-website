import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";

function decodeBase64Url(value: string) {
  return Buffer.from(value.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const signedRequest = String(form.get("signed_request") || "");
  const [signaturePart, payloadPart] = signedRequest.split(".");
  const secret = process.env.META_APP_SECRET;

  if (!signaturePart || !payloadPart || !secret) {
    return NextResponse.json({ error: "Codsiga lama xaqiijin." }, { status: 400 });
  }

  const supplied = decodeBase64Url(signaturePart);
  const expected = createHmac("sha256", secret).update(payloadPart).digest();
  if (
    supplied.length !== expected.length ||
    !timingSafeEqual(supplied, expected)
  ) {
    return NextResponse.json({ error: "Saxiixa Meta waa khaldan yahay." }, { status: 403 });
  }

  const payload = JSON.parse(decodeBase64Url(payloadPart).toString("utf8"));
  const confirmationCode = createHmac("sha256", secret)
    .update(String(payload.user_id || "unknown"))
    .digest("hex")
    .slice(0, 32);
  if (payload.user_id) {
    const { error } = await createAdminSupabaseClient()
      .from("social_accounts")
      .delete()
      .eq("platform", "facebook")
      .eq("external_user_id", String(payload.user_id));

    if (error) {
      console.error("Meta data deletion callback failed", error);
      return NextResponse.json(
        { error: "Xogta xiriirka lama tirtiri karin." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({
    url: `${process.env.NEXT_PUBLIC_SITE_URL || "https://xis.so"}/data-deletion?code=${confirmationCode}`,
    confirmation_code: confirmationCode,
  });
}
