import { NextResponse } from "next/server";
import { requireSocialRole } from "@/lib/social/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/server";

export async function GET() {
  const access = await requireSocialRole();
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const [{ data: posts, error }, accountResult] = await Promise.all([
    access.supabase
      .from("social_posts")
      .select(
        "id,title,summary,facebook_caption,website_content,website_post_id,status,scheduled_at,published_at,publish_to_facebook,publish_to_website,featured_image_url,created_at,created_by",
      )
      .order("created_at", { ascending: false })
      .limit(100),
    Promise.resolve().then(async () => {
      try {
        return await createAdminSupabaseClient()
          .from("social_accounts")
          .select(
            "id,display_name,external_account_id,is_active,token_expires_at,connected_at",
          )
          .eq("platform", "facebook")
          .eq("is_active", true)
          .maybeSingle();
      } catch {
        return { data: null };
      }
    }),
  ]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const counts = (posts || []).reduce<Record<string, number>>((all, post) => {
    all[post.status] = (all[post.status] || 0) + 1;
    return all;
  }, {});

  return NextResponse.json({
    role: access.role,
    fullName: access.fullName,
    counts,
    posts: posts || [],
    facebook: accountResult.data || null,
  });
}
