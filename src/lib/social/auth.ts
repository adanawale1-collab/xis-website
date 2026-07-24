import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type SocialRole = "owner" | "admin" | "editor";

const roleMap: Record<string, SocialRole | undefined> = {
  super_admin: "owner",
  national_executive: "admin",
  staff: "editor",
};

export async function requireSocialRole(
  allowed: SocialRole[] = ["owner", "admin", "editor"],
) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { error: "Fadlan marka hore soo gal.", status: 401 as const };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role,full_name")
    .eq("id", user.id)
    .single();

  const role = roleMap[String(profile?.role || "")];
  if (profileError || !role || !allowed.includes(role)) {
    return {
      error: "Ma lihid awoodda qaybtan.",
      status: 403 as const,
    };
  }

  return {
    supabase,
    user,
    role,
    fullName: String(profile.full_name || "Maamule XIS"),
  };
}

export function rejectCrossSiteMutation(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return null;

  try {
    if (new URL(origin).host !== host) {
      return NextResponse.json(
        { error: "Codsigan meel kale ayuu ka yimid." },
        { status: 403 },
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Origin-ka codsiga lama aqoonsan." },
      { status: 400 },
    );
  }

  return null;
}
