import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { decryptSecret } from "@/lib/social/crypto";
import { publishFacebookPost } from "@/lib/social/meta";

type SocialPost = {
  id: string;
  title: string;
  facebook_caption: string | null;
  website_content: string | null;
  summary: string | null;
  slug: string | null;
  category: string | null;
  tags: string[];
  featured_image_url: string | null;
  publish_to_facebook: boolean;
  publish_to_website: boolean;
  status: string;
  created_by: string;
  website_post_id: string | null;
};

async function alreadyPublished(postId: string, platform: string) {
  const admin = createAdminSupabaseClient();
  const { data } = await admin
    .from("social_publish_logs")
    .select("id,external_post_id,external_post_url")
    .eq("post_id", postId)
    .eq("platform", platform)
    .eq("status", "published")
    .maybeSingle();
  return data;
}

async function nextAttempt(postId: string, platform: string) {
  const admin = createAdminSupabaseClient();
  const { count } = await admin
    .from("social_publish_logs")
    .select("id", { count: "exact", head: true })
    .eq("post_id", postId)
    .eq("platform", platform)
    .eq("status", "failed");
  return Math.min((count || 0) + 1, 3);
}

async function writeLog(input: {
  postId: string;
  platform: "facebook" | "website";
  status: "published" | "failed" | "skipped";
  attempt: number;
  externalId?: string;
  externalUrl?: string;
  error?: string;
}) {
  const admin = createAdminSupabaseClient();
  await admin.from("social_publish_logs").insert({
    post_id: input.postId,
    platform: input.platform,
    status: input.status,
    external_post_id: input.externalId || null,
    external_post_url: input.externalUrl || null,
    error_message: input.error || null,
    attempt_number: input.attempt,
    idempotency_key: `${input.postId}:${input.platform}`,
    completed_at: new Date().toISOString(),
  });
}

async function publishWebsite(post: SocialPost) {
  const existing = await alreadyPublished(post.id, "website");
  if (existing) return { ok: true, skipped: true };

  const admin = createAdminSupabaseClient();
  const slug =
    post.slug ||
    `${post.title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "")}-${post.id.slice(0, 8)}`;
  const payload = {
    author_id: post.created_by,
    slug,
    title_so: post.title,
    excerpt_so: post.summary || "",
    body_so: post.website_content || post.facebook_caption || "",
    cover_path: post.featured_image_url,
    status: "published",
    published_at: new Date().toISOString(),
  };
  const query = post.website_post_id
    ? admin.from("posts").update(payload).eq("id", post.website_post_id).select("id").single()
    : admin.from("posts").insert(payload).select("id").single();
  const { data, error } = await query;
  const attempt = await nextAttempt(post.id, "website");

  if (error || !data) {
    await writeLog({
      postId: post.id,
      platform: "website",
      status: "failed",
      attempt,
      error: error?.message || "Website article lama kaydin.",
    });
    throw error || new Error("Website article lama kaydin.");
  }

  const url = `https://xis.so/news/${slug}`;
  await admin
    .from("social_posts")
    .update({ website_post_id: data.id, slug })
    .eq("id", post.id);
  await writeLog({
    postId: post.id,
    platform: "website",
    status: "published",
    attempt,
    externalId: data.id,
    externalUrl: url,
  });
  return { ok: true, url };
}

async function publishFacebook(post: SocialPost, articleUrl?: string) {
  const existing = await alreadyPublished(post.id, "facebook");
  if (existing) return { ok: true, skipped: true };

  const admin = createAdminSupabaseClient();
  const { data: account, error: accountError } = await admin
    .from("social_accounts")
    .select("external_account_id,encrypted_access_token")
    .eq("platform", "facebook")
    .eq("is_active", true)
    .maybeSingle();
  const attempt = await nextAttempt(post.id, "facebook");

  if (accountError || !account) {
    const message = "Facebook Page wali lama xiriirin.";
    await writeLog({
      postId: post.id,
      platform: "facebook",
      status: "failed",
      attempt,
      error: message,
    });
    throw new Error(message);
  }

  try {
    const externalId = await publishFacebookPost({
      pageId: account.external_account_id,
      pageToken: decryptSecret(account.encrypted_access_token),
      message: post.facebook_caption || post.summary || post.title,
      link: articleUrl,
      imageUrl: post.featured_image_url,
    });
    const externalUrl = `https://www.facebook.com/${externalId}`;
    await writeLog({
      postId: post.id,
      platform: "facebook",
      status: "published",
      attempt,
      externalId,
      externalUrl,
    });
    return { ok: true, url: externalUrl };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Facebook post-ku wuu fashilmay.";
    await writeLog({
      postId: post.id,
      platform: "facebook",
      status: "failed",
      attempt,
      error: message,
    });
    throw error;
  }
}

export async function publishSocialPost(postId: string) {
  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from("social_posts")
    .select("*")
    .eq("id", postId)
    .single();

  if (error || !data) throw error || new Error("Qoraalka lama helin.");
  const post = data as SocialPost;
  if (!["approved", "scheduled", "failed"].includes(post.status)) {
    throw new Error("Qoraalkan wali lama ansixin.");
  }

  const results: Record<string, unknown> = {};
  let articleUrl: string | undefined;
  const errors: string[] = [];

  if (post.publish_to_website) {
    try {
      const website = await publishWebsite(post);
      results.website = website;
      if ("url" in website && typeof website.url === "string") {
        articleUrl = website.url;
      }
    } catch (publishError) {
      errors.push(
        publishError instanceof Error
          ? publishError.message
          : "Website publishing wuu fashilmay.",
      );
    }
  }

  if (post.publish_to_facebook) {
    try {
      results.facebook = await publishFacebook(post, articleUrl);
    } catch (publishError) {
      errors.push(
        publishError instanceof Error
          ? publishError.message
          : "Facebook publishing wuu fashilmay.",
      );
    }
  }

  const status = errors.length ? "failed" : "published";
  await admin
    .from("social_posts")
    .update({
      status,
      published_at: status === "published" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", post.id);

  if (errors.length) throw new Error(errors.join(" "));
  return results;
}
