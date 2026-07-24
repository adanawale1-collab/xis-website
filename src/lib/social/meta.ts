const graphVersion = process.env.META_GRAPH_VERSION || "v24.0";
const graphBase = `https://graph.facebook.com/${graphVersion}`;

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
  });
  const response = await fetch(`${graphBase}/me/accounts?${params}`, {
    cache: "no-store",
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error?.message || "Facebook Pages lama soo qaadi karin.");
  }
  return Array.isArray(payload.data) ? payload.data : [];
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
