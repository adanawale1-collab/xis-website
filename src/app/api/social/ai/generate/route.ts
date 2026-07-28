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
        required: ["title", "sourceType", "url"],
        properties: {
          title: { type: "string" },
          sourceType: { type: "string" },
          url: { type: "string" },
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
  const research = body?.research !== false;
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
      url: source.source_url || "",
      content: String(source.content).slice(0, 12000),
    })),
    ...(publishedPosts || []).map((post) => ({
      title: post.title_so,
      type: "news",
      url: "",
      content: `${post.excerpt_so || ""}\n${post.body_so || ""}`.slice(0, 6000),
    })),
  ];

  if (!officialContext.length && !research) {
    return NextResponse.json(
      {
        error:
          "Xogta rasmiga ah wali lama gelin content_sources; AI-gu ma samayn karo qoraal la hubo.",
      },
      { status: 409 },
    );
  }

  const system = `Waxaad tahay kaaliyaha cilmi-baarista iyo qoraalka rasmiga ah ee Xisbiga Isbeddel-doonka Soomaaliyeed (XIS).
Ku qor Af-Soomaali cad, faahfaahsan, soo jiidasho leh, sharaf leh oo rasmi ah.
Faham mowduuca, ka fikir dhinacyadiisa muhiimka ah, kadibna samee cilmi-baaris web oo ku saabsan xaqiiqooyinka cusub ee loo baahan yahay.
Mudnaanta sii ilaha asalka ah iyo kuwa lagu kalsoon yahay: hay'adaha dowliga ah, Qaramada Midoobay, Bangiga Adduunka, cilmi-baaris jaamacadeed iyo warbaahin sumcad leh.
Xogta XIS ee lagu siiyay u isticmaal aragtida iyo siyaasadda xisbiga; ha u bandhigin aragtida XIS sidii xaqiiqo madax-bannaan.
Ha curin xaqiiqo, tiro, dhacdo, qof, taariikh ama ballanqaad. Xaqiiqo kasta oo dibadda laga keenay ha lahaato source URL sax ah.
Sources-ka ku qor dhammaan ilaha muhiimka ah ee aad isticmaashay. Haddii xogtu is khilaafto ama aan la hubin, si cad u sheeg.
Ka fogow aflagaado, nacayb, hanjabaad, qabiil/diin ku salaysan bartilmaameed, xog qofeed iyo eedayn aan caddayn lahayn.
Post-ku ha yeesho hal fariin muhiim ah, cinwaan soo jiidasho leh iyo call-to-action aan khiyaano ahayn.
Magaca XIS si dabiici ah ugu dar. Natiijadu waa QABYO oo keliya. Marnaba ha sheegan in la ansixiyay ama la daabacay; qof maamul ah ayaa hubinaya ilaha, ansixinayana ka hor daabacaadda.`;

  const createResponse = (toolType: "web_search" | "web_search_preview") =>
    fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-5-mini",
      instructions: system,
      input: `Mawduuca la codsaday:\n${topic}\n\nXogta rasmiga ah ee XIS:\n${JSON.stringify(officialContext)}`,
      tools: research ? [{ type: toolType }] : undefined,
      text: {
        format: {
          type: "json_schema",
          name: "xis_social_draft",
          strict: true,
          schema: outputSchema,
        },
      },
      store: false,
    }),
    cache: "no-store",
  });
  let response = await createResponse("web_search");
  let payload = await response.json();
  if (
    research &&
    response.status === 400 &&
    /web_search|tool/i.test(payload.error?.message || "")
  ) {
    response = await createResponse("web_search_preview");
    payload = await response.json();
  }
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
    const draft = JSON.parse(outputText);
    const citations = (payload.output || [])
      .flatMap(
        (item: {
          action?: { sources?: Array<{ title?: string; url?: string }> };
          content?: Array<{
            annotations?: Array<{ type?: string; title?: string; url?: string }>;
          }>;
        }) => [
          ...(item.action?.sources || []),
          ...(item.content || []).flatMap((content) => content.annotations || []),
        ],
      )
      .filter((source: { url?: string }) => source.url)
      .map((source: { title?: string; url?: string }) => ({
        title: source.title || source.url || "Web source",
        sourceType: "web",
        url: source.url,
      }));
    const allSources = [...(draft.sources || []), ...citations].filter(
      (source, index, list) =>
        list.findIndex(
          (candidate) =>
            (source.url && candidate.url === source.url) ||
            (!source.url && candidate.title === source.title),
        ) === index,
    );
    return NextResponse.json({
      draft: { ...draft, sources: allSources },
      researchUsed: research,
      researchSourceCount: allSources.filter(
        (source) => source.sourceType === "web" || source.url,
      ).length,
    });
  } catch {
    return NextResponse.json(
      { error: "AI-gu ma soo celin qaab sax ah." },
      { status: 502 },
    );
  }
}
