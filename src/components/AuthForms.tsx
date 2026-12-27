"use client";

import Script from "next/script";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function JoinForm() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setMessage("");

    try {
      const form = new FormData(formElement);
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(form.entries()), turnstileToken: form.get("cf-turnstile-response") }),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage(`Diiwaangelintu ma dhicin: ${data.error ?? "Cilad lama filaan ah"}`);
        return;
      }

      setMessage(data.message);
      formElement.reset();
    } catch (error) {
      setMessage(`Diiwaangelintu ma dhicin: ${error instanceof Error ? error.message : "Cilad lama filaan ah"}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="container panel form-grid">
      {turnstileSiteKey && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />}
      <div className="field"><label>Magaca buuxa</label><input name="full_name" required /></div>
      <div className="field"><label>Taariikhda dhalashada</label><input type="date" name="date_of_birth" required /></div>
      <div className="field"><label>Email</label><input type="email" name="email" required /></div>
      <div className="field"><label>Lambarka telefoonka iyo country code</label><input type="tel" name="phone" placeholder="Tusaale: +252, +44, +1…" required /></div>
      <div className="field"><label>Furaha sirta ah</label><input type="password" name="password" minLength={8} required /></div>
      <div className="field"><label>Waddanka aad hadda joogto</label><input name="country" placeholder="Tusaale: Soomaaliya, UK, USA…" required /></div>
      <div className="field"><label>Magaalada aad hadda joogto</label><input name="city" required /></div>
      <div className="field">
        <label>Maamul Goboleed ama laan dibadeed (ikhtiyaari)</label>
        <select name="region" defaultValue="">
          <option value="">Qurba-joog / wali lama dooran</option>
          <option>Gobolka Banaadir</option><option>Galmudug</option><option>Puntland</option>
          <option>Jubbaland</option><option>Hirshabelle</option><option>Koonfur Galbeed</option><option>Waqooyi Bari</option>
        </select>
      </div>
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {turnstileSiteKey && <div className="field full"><div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-action="register" /></div>}
      <div className="field full"><label><input name="consent" type="checkbox" required style={{ width: "auto" }} /> Waxaan xaqiijinayaa inaan Soomaali ahay, 15 sano ama ka weynahay, aqbalayana <Link href="/terms">shuruudaha xubinnimada</Link> iyo <Link href="/privacy">siyaasadda xogta</Link>.</label></div>
      <div className="full">
        <button disabled={busy} className="btn btn-primary" type="submit">{busy ? "Waa la dirayaa…" : "Gudbi codsiga"}</button>
        {message && <p className="notice" role="status">{message}</p>}
        <p><Link href="/resend-confirmation">Ma helin email-ka xaqiijinta? Dib u dir</Link></p>
      </div>
    </form>
  );
}

export function LoginForm({authError = false}: {authError?: boolean}) {
  const [message, setMessage] = useState(authError ? 'Link-ga email-ku wuu dhacay ama lama xaqiijin karo. Codso email xaqiijin ah ama link fure cusub.' : '');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const form = new FormData(event.currentTarget);
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      if (error) setMessage(error.code === 'email_not_confirmed'
        ? 'Email-kaaga wali lama xaqiijin. Adeegso “Dib u dir email-ka xaqiijinta” ee hoose.'
        : `Gelitaanku ma dhicin: ${error.message}`);
      else {
        const { data: { user } } = await supabase.auth.getUser();
        const { data: profile } = user ? await supabase.from("profiles").select("role").eq("id", user.id).single() : { data: null };
        const role = profile?.role;
        if (["national_executive", "super_admin"].includes(role)) location.href = "/admin";
        else if (["staff", "district_leader", "regional_leader"].includes(role)) location.href = "/admin/news";
        else location.href = "/member";
      }
    } catch (error) {
      setMessage(`Gelitaanku ma dhicin: ${error instanceof Error ? error.message : "Cilad lama filaan ah"}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel" style={{ maxWidth: 480, margin: "40px auto" }}>
      <div className="eyebrow">Xubnaha XIS</div><h1>Soo gal</h1>
      <div className="field"><label>Email</label><input name="email" type="email" required /></div><br />
      <div className="field"><label>Furaha sirta ah</label><input name="password" type="password" required /></div><br />
      <button disabled={busy} className="btn btn-primary" style={{ width: "100%" }}>{busy ? "Sug…" : "Soo gal"}</button>
      {message && <p className="notice" role="status">{message}</p>}
      <p><Link href="/forgot-password">Ma illowday furaha sirta ah?</Link></p>
      <p><Link href="/resend-confirmation">Dib u dir email-ka xaqiijinta</Link></p>
    </form>
  );
}
