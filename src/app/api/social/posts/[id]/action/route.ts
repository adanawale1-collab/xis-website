import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  rejectCrossSiteMutation,
  requireSocialRole,
} from "@/lib/social/auth";
import {
  deletePublishedSocialPost,
  editPublishedSocialPost,
  publishSocialPost,
  type PublishedTarget,
} from "@/lib/social/publisher";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const crossSite = rejectCrossSiteMutation(request);
  if (crossSite) return crossSite;
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const action = String(body?.action || "");
  const reason =
    typeof body?.reason === "string" ? body.reason.trim().slice(0, 4000) : null;
  const managementActions = [
    "approve",
    "reject",
    "request_changes",
    "schedule",
    "publish_now",
    "return_to_draft",
    "edit_published",
    "delete_published",
  ];
  const access = await requireSocialRole(
    managementActions.includes(action)
      ? ["owner", "admin"]
      : ["owner", "admin", "editor"],
  );
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const { data: post, error: postError } = await access.supabase
    .from("social_posts")
    .select("*")
    .eq("id", id)
    .single();
  if (postError || !post) {
    return NextResponse.json({ error: "Qoraalka lama helin." }, { status: 404 });
  }

  if (action === "submit") {
    if (!["draft", "rejected"].includes(post.status)) {
      return NextResponse.json(
        { error: "Qoraalkan looma diri karo ansixin." },
        { status: 409 },
      );
    }
    const { error } = await access.supabase
      .from("social_posts")
      .update({ status: "pending_approval", updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await access.supabase.from("social_approvals").insert({
      post_id: id,
      action: "submitted",
      actor_id: access.user.id,
      reason,
    });
  } else if (action === "approve") {
    const now = new Date().toISOString();
    const { error } = await access.supabase
      .from("social_posts")
      .update({
        status: "approved",
        approved_by: access.user.id,
        approved_at: now,
        updated_at: now,
      })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await access.supabase.from("social_approvals").insert({
      post_id: id,
      action: "approved",
      actor_id: access.user.id,
      reason,
    });
  } else if (action === "reject" || action === "request_changes") {
    if (!reason) {
      return NextResponse.json(
        { error: "Sababta waa waajib." },
        { status: 400 },
      );
    }
    const status = action === "reject" ? "rejected" : "draft";
    const { error } = await access.supabase
      .from("social_posts")
      .update({
        status,
        approved_by: null,
        approved_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await access.supabase.from("social_approvals").insert({
      post_id: id,
      action: action === "reject" ? "rejected" : "changes_requested",
      actor_id: access.user.id,
      reason,
    });
  } else if (action === "return_to_draft") {
    const { error } = await access.supabase
      .from("social_posts")
      .update({
        status: "draft",
        approved_by: null,
        approved_at: null,
        scheduled_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await access.supabase.from("social_approvals").insert({
      post_id: id,
      action: "returned_to_draft",
      actor_id: access.user.id,
      reason,
    });
  } else if (action === "schedule") {
    if (!["approved", "scheduled"].includes(post.status)) {
      return NextResponse.json(
        { error: "Marka hore qoraalka ansixi." },
        { status: 409 },
      );
    }
    const scheduledAt = new Date(String(body?.scheduledAt || ""));
    if (!Number.isFinite(scheduledAt.getTime()) || scheduledAt <= new Date()) {
      return NextResponse.json(
        { error: "Dooro waqti mustaqbalka ah." },
        { status: 400 },
      );
    }
    const iso = scheduledAt.toISOString();
    const { error } = await access.supabase
      .from("social_posts")
      .update({ status: "scheduled", scheduled_at: iso, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await access.supabase.from("social_schedules").insert({
      post_id: id,
      scheduled_at: iso,
      idempotency_key: `${id}:${iso}:${randomUUID()}`,
    });
  } else if (action === "publish_now") {
    if (!["approved", "scheduled", "failed"].includes(post.status)) {
      return NextResponse.json(
        { error: "Marka hore qoraalka ansixi." },
        { status: 409 },
      );
    }
    try {
      const result = await publishSocialPost(id);
      return NextResponse.json({ ok: true, result });
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error ? error.message : "Daabacaaddu way fashilantay.",
        },
        { status: 502 },
      );
    }
  } else if (action === "edit_published") {
    const target = String(body?.target || "") as PublishedTarget;
    const title = String(body?.title || "").trim().slice(0, 240);
    const summary = String(body?.summary || "").trim().slice(0, 1000);
    const facebookCaption = String(body?.facebookCaption || "").trim().slice(0, 10000);
    const websiteContent = String(body?.websiteContent || "").trim().slice(0, 100000);
    if (!["facebook", "website", "both"].includes(target) || !title) {
      return NextResponse.json(
        { error: "Cinwaan iyo halka la saxayo waa waajib." },
        { status: 400 },
      );
    }
    try {
      await editPublishedSocialPost({
        postId: id,
        actorId: access.user.id,
        target,
        title,
        summary,
        facebookCaption,
        websiteContent,
      });
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Saxiddu way fashilantay." },
        { status: 502 },
      );
    }
  } else if (action === "delete_published") {
    const target = String(body?.target || "") as PublishedTarget;
    const confirmTitle = String(body?.confirmTitle || "").trim();
    if (!["facebook", "website", "both"].includes(target)) {
      return NextResponse.json({ error: "Dooro halka laga tirtirayo." }, { status: 400 });
    }
    if (confirmTitle !== post.title) {
      return NextResponse.json(
        { error: "Cinwaanka xaqiijinta lama mid aha qoraalka." },
        { status: 400 },
      );
    }
    try {
      await deletePublishedSocialPost({
        postId: id,
        actorId: access.user.id,
        target,
      });
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Tirtiriddu way fashilantay." },
        { status: 502 },
      );
    }
  } else {
    return NextResponse.json(
      { error: "Amarkan lama aqoonsan." },
      { status: 400 },
    );
  }

  return NextResponse.json({ ok: true });
}
