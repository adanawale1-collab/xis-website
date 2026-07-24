import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { publishSocialPost } from "@/lib/social/publisher";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");
  if (!secret || authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Lama oggola." }, { status: 401 });
  }

  const admin = createAdminSupabaseClient();
  const now = new Date().toISOString();
  const { data: schedules, error } = await admin
    .from("social_schedules")
    .select("id,post_id")
    .eq("status", "pending")
    .lte("scheduled_at", now)
    .order("scheduled_at")
    .limit(10);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const results = [];
  for (const schedule of schedules || []) {
    await admin
      .from("social_schedules")
      .update({ status: "processing", updated_at: new Date().toISOString() })
      .eq("id", schedule.id)
      .eq("status", "pending");
    try {
      const result = await publishSocialPost(schedule.post_id);
      await admin
        .from("social_schedules")
        .update({ status: "completed", updated_at: new Date().toISOString() })
        .eq("id", schedule.id);
      results.push({ id: schedule.id, ok: true, result });
    } catch (publishError) {
      const { data: attempts } = await admin
        .from("social_publish_logs")
        .select("platform,attempt_number")
        .eq("post_id", schedule.post_id)
        .eq("status", "failed");
      const maximumAttempt = Math.max(
        0,
        ...(attempts || []).map((attempt) => Number(attempt.attempt_number)),
      );
      await admin
        .from("social_schedules")
        .update({
          status: maximumAttempt >= 3 ? "failed" : "pending",
          updated_at: new Date().toISOString(),
        })
        .eq("id", schedule.id);
      results.push({
        id: schedule.id,
        ok: false,
        error:
          publishError instanceof Error
            ? publishError.message
            : "Daabacaaddu way fashilantay.",
      });
    }
  }

  return NextResponse.json({ checked: schedules?.length || 0, results });
}
