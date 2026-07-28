import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { decryptSecret } from "@/lib/social/crypto";
import {
  deleteFacebookPost,
  publishFacebookPost,
  updateFacebookPost,
} from "@/lib/social/meta";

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
  published_at: string | null;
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

export type PublishedTarget = "facebook" | "website" | "both";

function includesTarget(target: PublishedTarget, platform: "facebook" | "website") {
  return target === "both" || target === platform;
}

async function saveVersion(post: SocialPost, actorId: string, note: string) {
  const admin = createAdminSupabaseClient();
  const { data: latest } = await admin
    .from("social_post_versions")
    .select("version_number")
    .eq("post_id", post.id)
    .order("version_number", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await admin.from("social_post_versions").insert({
    post_id: post.id,
    version_number: (latest?.version_number || 0) + 1,
    snapshot: post,
    changed_by: actorId,
    change_note: note,
  });
  if (error) throw error;
}

async function getFacebookPublication(postId: string) {
  const admin = createAdminSupabaseClient();
  const [{ data: publication }, { data: account }] = await Promise.all([
    admin
      .from("social_publish_logs")
      .select("id,external_post_id")
      .eq("post_id", postId)
      .eq("platform", "facebook")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    admin
      .from("social_accounts")
      .select("encrypted_access_token")
      .eq("platform", "facebook")
      .eq("is_active", true)
      .maybeSingle(),
  ]);
  if (!publication?.external_post_id || !account?.encrypted_access_token) {
    throw new Error("Qoraalka ama xiriirka Facebook lama helin.");
  }
  return {
    logId: publication.id as string,
    postId: publication.external_post_id as string,
    token: decryptSecret(account.encrypted_access_token as string),
  };
}

export async function editPublishedSocialPost(input: {
  postId: string;
  actorId: string;
  target: PublishedTarget;
  title: string;
  summary: string;
  facebookCaption: string;
  websiteContent: string;
}) {
  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from("social_posts")
    .select("*")
    .eq("id", input.postId)
    .single();
  if (error || !data) throw error || new Error("Qoraalka lama helin.");
  const post = data as SocialPost;
  if (post.status !== "published") throw new Error("Qoraalkani ma daabacna.");
  if (includesTarget(input.target, "facebook") && !post.publish_to_facebook) {
    throw new Error("Qoraalkan Facebook laguma daabicin.");
  }
  if (includesTarget(input.target, "website") && !post.publish_to_website) {
    throw new Error("Qoraalkan website-ka laguma daabicin.");
  }

  await saveVersion(post, input.actorId, `Wax ka beddel: ${input.target}`);

  if (includesTarget(input.target, "facebook")) {
    const publication = await getFacebookPublication(post.id);
    await updateFacebookPost({
      postId: publication.postId,
      pageToken: publication.token,
      message: input.facebookCaption,
    });
  }
  if (includesTarget(input.target, "website")) {
    if (!post.website_post_id) throw new Error("Maqaalka website-ka lama helin.");
    const { error: websiteError } = await admin
      .from("posts")
      .update({
        title_so: input.title,
        excerpt_so: input.summary,
        body_so: input.websiteContent,
        cover_path: post.featured_image_url,
      })
      .eq("id", post.website_post_id);
    if (websiteError) throw websiteError;
  }

  const changes: Record<string, string> = {
    title: input.title,
    summary: input.summary,
    updated_at: new Date().toISOString(),
  };
  if (includesTarget(input.target, "facebook")) {
    changes.facebook_caption = input.facebookCaption;
  }
  if (includesTarget(input.target, "website")) {
    changes.website_content = input.websiteContent;
  }
  const { error: updateError } = await admin
    .from("social_posts")
    .update(changes)
    .eq("id", post.id);
  if (updateError) throw updateError;
}

export async function deletePublishedSocialPost(input: {
  postId: string;
  actorId: string;
  target: PublishedTarget;
}) {
  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from("social_posts")
    .select("*")
    .eq("id", input.postId)
    .single();
  if (error || !data) throw error || new Error("Qoraalka lama helin.");
  const post = data as SocialPost;
  if (post.status !== "published") throw new Error("Qoraalkani ma daabacna.");
  await saveVersion(post, input.actorId, `Tirtirid: ${input.target}`);

  if (includesTarget(input.target, "facebook")) {
    const publication = await getFacebookPublication(post.id);
    await deleteFacebookPost({
      postId: publication.postId,
      pageToken: publication.token,
    });
    await admin
      .from("social_publish_logs")
      .update({
        status: "skipped",
        error_message: "Waxaa tirtiray maamulka.",
        completed_at: new Date().toISOString(),
      })
      .eq("id", publication.logId);
  }
  if (includesTarget(input.target, "website")) {
    if (!post.website_post_id) throw new Error("Maqaalka website-ka lama helin.");
    const { error: websiteError } = await admin
      .from("posts")
      .delete()
      .eq("id", post.website_post_id);
    if (websiteError) throw websiteError;
    await admin
      .from("social_publish_logs")
      .update({
        status: "skipped",
        error_message: "Waxaa tirtiray maamulka.",
        completed_at: new Date().toISOString(),
      })
      .eq("post_id", post.id)
      .eq("platform", "website")
      .eq("status", "published");
  }

  const facebookRemains =
    post.publish_to_facebook && !includesTarget(input.target, "facebook");
  const websiteRemains =
    post.publish_to_website && !includesTarget(input.target, "website");
  const { error: updateError } = await admin
    .from("social_posts")
    .update({
      publish_to_facebook: facebookRemains,
      publish_to_website: websiteRemains,
      website_post_id: websiteRemains ? post.website_post_id : null,
      status: facebookRemains || websiteRemains ? "published" : "draft",
      published_at:
        facebookRemains || websiteRemains ? post.published_at : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", post.id);
  if (updateError) throw updateError;
}
