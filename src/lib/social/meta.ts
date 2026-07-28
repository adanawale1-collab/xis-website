import {
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

const graphVersion = process.env.META_GRAPH_VERSION || "v24.0";
const graphBase = `https://graph.facebook.com/${graphVersion}`;
const stateLifetimeMs = 15 * 60 * 1000;

function appCredentials() {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const redirectUri =
    process.env.META_REDIRECT_URI ||
    "https://xis.so/api/social/meta/callback";

  if (!appId || !appSecret) {
    throw new Error("META_APP_ID ama META_APP_SECRET lama dejin.");
  }

  return { appId, appSecret, redirectUri };
}

export function createMetaState(userId: string) {
  const { appSecret } = appCredentials();
  const payload = Buffer.from(
    JSON.stringify({
      userId,
      issuedAt: Date.now(),
      nonce: randomBytes(18).toString("base64url"),
    }),
  ).toString("base64url");
  const signature = createHmac("sha256", appSecret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${signature}`;
}

export function verifyMetaState(state: string, userId: string) {
  const { appSecret } = appCredentials();
  const [payload, signature, extra] = state.split(".");
  if (!payload || !signature || extra) return false;

  const expectedSignature = createHmac("sha256", appSecret)
    .update(payload)
    .digest("base64url");
  const received = Buffer.from(signature);
  const expected = Buffer.from(expectedSignature);
  if (
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  ) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { userId?: string; issuedAt?: number };
    return (
      decoded.userId === userId &&
      typeof decoded.issuedAt === "number" &&
      decoded.issuedAt <= Date.now() &&
      Date.now() - decoded.issuedAt <= stateLifetimeMs
    );
  } catch {
    return false;
  }
}

export function metaLoginUrl(state: string) {
  const { appId, redirectUri } = appCredentials();
  const params = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    state,
    response_type: "code",
    scope:
      "pages_show_list,pages_read_engagement,pages_manage_posts,read_insights",
  });
  return `https://www.facebook.com/${graphVersion}/dialog/oauth?${params}`;
}

export async function exchangeMetaCode(code: string) {
  const { appId, appSecret, redirectUri } = appCredentials();
  const params = new URLSearchParams({
    client_id: appId,
    client_secret: appSecret,
    redirect_uri: redirectUri,
    code,
  });
  const response = await fetch(`${graphBase}/oauth/access_token?${params}`, {
    cache: "no-store",
  });
  const payload = await response.json();
  if (!response.ok || !payload.access_token) {
    throw new Error(payload.error?.message || "Meta token lama helin.");
  }
  return String(payload.access_token);
}

export type MetaPage = {
  id: string;
  name: string;
  access_token: string;
  tasks?: string[];
};

export async function getMetaUserId(userToken: string) {
  const params = new URLSearchParams({
    access_token: userToken,
    fields: "id",
  });
  const response = await fetch(`${graphBase}/me?${params}`, {
    cache: "no-store",
  });
  const payload = await response.json();
  if (!response.ok || !payload.id) {
    throw new Error(payload.error?.message || "Meta user lama xaqiijin.");
  }
  return String(payload.id);
}

export async function getMetaPages(userToken: string): Promise<MetaPage[]> {
  const params = new URLSearchParams({
    access_token: userToken,
    fields: "id,name,access_token,tasks",
    limit: "100",
  });
  const response = await fetch(`${graphBase}/me/accounts?${params}`, {
    cache: "no-store",
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error?.message || "Facebook Pages lama soo qaadi karin.");
  }
  const pages: MetaPage[] = Array.isArray(payload.data) ? payload.data : [];
  if (pages.length) return pages;

  // Facebook Login for Business can return an empty /me/accounts list even
  // after a specific Page was selected. Query the configured Page directly
  // with the same user token so Meta still enforces every granted permission.
  const pageId = process.env.META_PAGE_ID;
  if (!pageId) return [];

  const pageParams = new URLSearchParams({
    access_token: userToken,
    fields: "id,name,access_token",
  });
  const pageResponse = await fetch(`${graphBase}/${pageId}?${pageParams}`, {
    cache: "no-store",
  });
  const pagePayload = await pageResponse.json();
  if (!pageResponse.ok || !pagePayload.id || !pagePayload.access_token) {
    console.error("[meta/pages] Configured Page lookup failed", {
      pageId,
      status: pageResponse.status,
      hasPageId: Boolean(pagePayload.id),
      hasPageAccessToken: Boolean(pagePayload.access_token),
      errorCode: pagePayload.error?.code,
      errorSubcode: pagePayload.error?.error_subcode,
      errorType: pagePayload.error?.type,
      errorMessage: pagePayload.error?.message,
    });
    const detail =
      pagePayload.error?.message ||
      "Page-ka XIS lagama helin access token la oggolaaday.";
    throw new Error(`Facebook Page-ka XIS lama soo qaadi karin: ${detail}`);
  }

  return [pagePayload as MetaPage];
}

export async function publishFacebookPost(input: {
  pageId: string;
  pageToken: string;
  message: string;
  link?: string | null;
  imageUrl?: string | null;
}) {
  const isImage = Boolean(input.imageUrl);
  const endpoint = isImage
    ? `${graphBase}/${input.pageId}/photos`
    : `${graphBase}/${input.pageId}/feed`;
  const body = new URLSearchParams({
    access_token: input.pageToken,
    message: input.message,
  });
  if (input.link && !isImage) body.set("link", input.link);
  if (input.imageUrl) body.set("url", input.imageUrl);

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  const payload = await response.json();
  if (!response.ok || (!payload.id && !payload.post_id)) {
    throw new Error(payload.error?.message || "Facebook post-ku wuu fashilmay.");
  }
  return String(payload.post_id || payload.id);
}

export async function updateFacebookPost(input: {
  postId: string;
  pageToken: string;
  message: string;
}) {
  const body = new URLSearchParams({
    access_token: input.pageToken,
    message: input.message,
  });
  const response = await fetch(`${graphBase}/${input.postId}`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  const payload = await response.json();
  if (!response.ok || payload.success !== true) {
    throw new Error(
      payload.error?.message || "Qoraalka Facebook lama beddeli karin.",
    );
  }
}

export async function deleteFacebookPost(input: {
  postId: string;
  pageToken: string;
}) {
  const params = new URLSearchParams({ access_token: input.pageToken });
  const response = await fetch(`${graphBase}/${input.postId}?${params}`, {
    method: "DELETE",
    cache: "no-store",
  });
  const payload = await response.json();
  if (!response.ok || payload.success !== true) {
    throw new Error(
      payload.error?.message || "Qoraalka Facebook lama tirtiri karin.",
    );
  }
}
