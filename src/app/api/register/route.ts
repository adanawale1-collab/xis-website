import { NextResponse } from "next/server";
import { registrationError } from '@/lib/member-journey';

const attempts = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_ATTEMPTS = 5;

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://ysisqvhtnwjcaklmjxrp.supabase.co";
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_GD9Pi6ZgnDJIyyZKk_gllg_4Df1EN9p";

export async function POST(request: Request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);

  try {
    let body;
    try { body = await request.json(); }
    catch { return NextResponse.json({error:'Codsiga lama aqbalin.'},{status:400}); }
    const ip = (request.headers.get("x-forwarded-for")?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "unknown").trim();
    const now = Date.now();
    const current = attempts.get(ip);
    const entry = !current || current.resetAt <= now ? { count: 0, resetAt: now + WINDOW_MS } : current;
    if (entry.count >= MAX_ATTEMPTS) {
      return NextResponse.json({ error: "Isku-dayo badan ayaa dhacay. Sug hal saac kadibna mar kale isku day." }, { status: 429 });
    }
    entry.count += 1;
    attempts.set(ip, entry);

    const invalid = registrationError(body);
    if(invalid) return NextResponse.json({error:invalid},{status:400});
    if (body.website) return NextResponse.json({ error: "Codsiga lama aqbalin." }, { status: 400 });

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
        email: body.email.trim(),
        password: body.password,
        data: {
          full_name: body.full_name.trim(),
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
