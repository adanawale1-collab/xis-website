import { NextRequest, NextResponse } from "next/server";
import {
  rejectCrossSiteMutation,
  requireSocialRole,
} from "@/lib/social/auth";

function cleanString(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: NextRequest) {
  const crossSite = rejectCrossSiteMutation(request);
  if (crossSite) return crossSite;

  const access = await requireSocialRole();
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const body = await request.json().catch(() => null);
  const title = cleanString(body?.title, 240);
  if (!title) {
    return NextResponse.json(
      { error: "Cinwaanka waa waajib." },
      { status: 400 },
    );
  }

  const destination = String(body?.destination || "both");
  if (!["facebook", "website", "both"].includes(destination)) {
    return NextResponse.json(
      { error: "Goobta daabacaadda lama aqoonsan." },
      { status: 400 },
    );
  }

  const status = body?.submitForApproval ? "pending_approval" : "draft";
  const payload = {
    title,
    facebook_caption: cleanString(body?.facebookCaption, 10000) || null,
    website_content: cleanString(body?.websiteContent, 100000) || null,
    summary: cleanString(body?.summary, 1000) || null,
    category: cleanString(body?.category, 100) || null,
    tags: Array.isArray(body?.tags)
      ? body.tags
          .map((tag: unknown) => cleanString(tag, 60))
          .filter(Boolean)
          .slice(0, 20)
      : [],
    featured_image_url: cleanString(body?.featuredImageUrl, 2000) || null,
    featured_image_alt: cleanString(body?.featuredImageAlt, 300) || null,
    publish_to_facebook: destination !== "website",
    publish_to_website: destination !== "facebook",
    status,
    created_by: access.user.id,
    ai_generated: Boolean(body?.aiGenerated),
    ai_sources: Array.isArray(body?.aiSources) ? body.aiSources : [],
    objective: cleanString(body?.objective, 500) || null,
    audience: cleanString(body?.audience, 300) || null,
    call_to_action: cleanString(body?.callToAction, 500) || null,
    image_idea: cleanString(body?.imageIdea, 1000) || null,
    image_prompt: cleanString(body?.imagePrompt, 4000) || null,
  };

  const { data, error } = await access.supabase
    .from("social_posts")
    .insert(payload)
    .select("*")
    .single();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (status === "pending_approval") {
    await access.supabase.from("social_approvals").insert({
      post_id: data.id,
      action: "submitted",
      actor_id: access.user.id,
    });
  }

  return NextResponse.json({ post: data }, { status: 201 });
}
