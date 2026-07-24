import { NextRequest, NextResponse } from "next/server";
import {
  rejectCrossSiteMutation,
  requireSocialRole,
} from "@/lib/social/auth";

const outputSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "title",
    "facebookCaption",
    "websiteContent",
    "summary",
    "callToAction",
    "tags",
    "imageIdea",
    "imagePrompt",
    "recommendedTime",
    "objective",
    "audience",
    "sources",
  ],
  properties: {
    title: { type: "string" },
    facebookCaption: { type: "string" },
    websiteContent: { type: "string" },
    summary: { type: "string" },
    callToAction: { type: "string" },
    tags: { type: "array", items: { type: "string" } },
    imageIdea: { type: "string" },
    imagePrompt: { type: "string" },
    recommendedTime: { type: "string" },
    objective: { type: "string" },
    audience: { type: "string" },
    sources: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "sourceType"],
        properties: {
          title: { type: "string" },
          sourceType: { type: "string" },
        },
      },
    },
  },
};

export async function POST(request: NextRequest) {
  const crossSite = rejectCrossSiteMutation(request);
  if (crossSite) return crossSite;
  const access = await requireSocialRole();
  if ("error" in access) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY wali lama dejin." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const topic =
    typeof body?.topic === "string" ? body.topic.trim().slice(0, 1000) : "";
  if (!topic) {
    return NextResponse.json(
      { error: "Mawduuca qoraalka geli." },
      { status: 400 },
    );
  }

  const [{ data: sources }, { data: publishedPosts }] = await Promise.all([
    access.supabase
      .from("content_sources")
      .select("title,source_type,content,source_url")
      .eq("is_active", true)
      .limit(12),
    access.supabase
      .from("posts")
      .select("title_so,excerpt_so,body_so,published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(8),
  ]);

  const officialContext = [
    ...(sources || []).map((source) => ({
      title: source.title,
      type: source.source_type,
      content: String(source.content).slice(0, 12000),
    })),
    ...(publishedPosts || []).map((post) => ({
      title: post.title_so,
      type: "news",
      content: `${post.excerpt_so || ""}\n${post.body_so || ""}`.slice(0, 6000),
    })),
  ];

  if (!officialContext.length) {
    return NextResponse.json(
      {
        error:
          "Xogta rasmiga ah wali lama gelin content_sources; AI-gu ma samayn karo qoraal la hubo.",
      },
      { status: 409 },
    );
  }

  const system = `Waxaad tahay kaaliyaha qoraalka rasmiga ah ee Xisbiga Isbeddel-doonka Soomaaliyeed (XIS).
Ku qor Af-Soomaali cad, gaaban, sharaf leh oo rasmi ah.
Isticmaal KELIYA xogta rasmiga ah ee lagu siiyay. Ha curin xaqiiqo, tiro, dhacdo, qof, taariikh ama ballanqaad aan sources-ka ku jirin.
Haddii xogtu ku filnayn, ha buuxin meelaha bannaan; si cad u sheeg xogta maqan.
Ka fogow aflagaado, nacayb, hanjabaad, qabiil/diin ku salaysan bartilmaameed, xog qofeed iyo eedayn aan caddayn lahayn.
Post-ku ha yeesho hal fariin muhiim ah, cinwaan soo jiidasho leh iyo call-to-action aan khiyaano ahayn.
Magaca XIS si dabiici ah ugu dar. Natiijadu waa draft oo keliya, mana aha daabacaad toos ah.`;

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      instructions: system,
      input: `Mawduuca la codsaday:\n${topic}\n\nXogta rasmiga ah:\n${JSON.stringify(officialContext)}`,
      text: {
        format: {
          type: "json_schema",
          name: "xis_social_draft",
          strict: true,
          schema: outputSchema,
        },
      },
    }),
    cache: "no-store",
  });
  const payload = await response.json();
  if (!response.ok) {
    return NextResponse.json(
      { error: payload.error?.message || "AI generation wuu fashilmay." },
      { status: 502 },
    );
  }

  const outputText =
    payload.output_text ||
    payload.output
      ?.flatMap((item: { content?: Array<{ text?: string }> }) => item.content || [])
      .map((item: { text?: string }) => item.text || "")
      .join("");
  try {
    return NextResponse.json({ draft: JSON.parse(outputText) });
  } catch {
    return NextResponse.json(
      { error: "AI-gu ma soo celin qaab sax ah." },
      { status: 502 },
    );
  }
}
