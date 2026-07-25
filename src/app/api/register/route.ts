import { NextResponse } from "next/server";

const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const supabaseUrl = "https://ysisqvhtnwjcaklmjxrp.supabase.co";
const publishableKey = "sb_publishable_GD9Pi6ZgnDJIyyZKk_gllg_4Df1EN9p";

export async function POST(request: Request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);

  try {
    const body = await request.json();
    const ip = (request.headers.get("x-forwarded-for")?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "unknown").trim();
    const now = Date.now();
    const current = attempts.get(ip);
    const entry = !current || current.resetAt <= now ? { count: 0, resetAt: now + WINDOW_MS } : current;
    if (entry.count >= MAX_ATTEMPTS) {
      return NextResponse.json({ error: "Isku-dayo badan ayaa dhacay. Sug hal saac kadibna mar kale isku day." }, { status: 429 });
    }
    entry.count += 1;
    attempts.set(ip, entry);

    if (body.website) return NextResponse.json({ error: "Codsiga lama aqbalin." }, { status: 400 });
    const required = ["full_name", "date_of_birth", "email", "phone", "password", "country", "city"];
    if (required.some((field) => typeof body[field] !== "string" || !body[field].trim()) || body.consent !== "on") {
      return NextResponse.json({ error: "Buuxi dhammaan meelaha waajibka ah oo aqbal shuruudaha." }, { status: 400 });
    }
    if (body.full_name.length > 120 || body.email.length > 254 || body.phone.length > 32 || body.country.length > 100 || body.city.length > 100) {
      return NextResponse.json({ error: "Xogta la geliyey way ka dheer tahay inta la oggol yahay." }, { status: 400 });
    }
    const birth = new Date(`${body.date_of_birth}T00:00:00Z`);
    const ageCutoff = new Date(); ageCutoff.setUTCFullYear(ageCutoff.getUTCFullYear() - 15);
    if (Number.isNaN(birth.getTime()) || birth > ageCutoff) return NextResponse.json({ error: "Xubintu waa inay jirtaa ugu yaraan 15 sano." }, { status: 400 });

    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
    if (turnstileSecret) {
      const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: turnstileSecret, response: body.turnstileToken, remoteip: ip }), signal: controller.signal,
      });
      const result = await verification.json() as { success?: boolean };
      if (!result.success) return NextResponse.json({ error: "Xaqiijinta amniga CAPTCHA ma guulaysan. Mar kale isku day." }, { status: 400 });
    }
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://xis.so").replace(/\/$/, "");
    const response = await fetch(`${supabaseUrl}/auth/v1/signup?redirect_to=${encodeURIComponent(`${siteUrl}/login`)}`, {
      method: "POST",
      headers: { apikey: publishableKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: body.email,
        password: body.password,
        data: {
          full_name: body.full_name,
          date_of_birth: body.date_of_birth,
          phone: body.phone,
          country: body.country,
          city: body.city,
          region: body.region,
        },
      }),
      signal: controller.signal,
    });
    const data = await response.json();

    if (!response.ok) {
      console.error("[register] Supabase rejected signup", { status: response.status, code: data?.code });
      return NextResponse.json({ error: data?.msg ?? data?.message ?? "Diiwaangelintu ma dhicin" }, { status: response.status });
    }

    console.log("[register] signup accepted", { userId: data?.user?.id });
    attempts.delete(ip);
    return NextResponse.json({
      success: true,
      message: "Diiwaangelintu way guulaysatay. Fadlan email-kaaga ka eeg fariinta xaqiijinta iyo Spam/Junk.",
    });
  } catch (error) {
    console.error("[register] request failed", { error: String(error) });
    return NextResponse.json({
      error: error instanceof Error && error.name === "AbortError"
        ? "Server-ku waqtigii jawaabta ayuu dhaafay. Fadlan mar kale isku day."
        : "Cilad server ayaa dhacday.",
    }, { status: 500 });
  } finally {
    clearTimeout(timer);
  }
}
