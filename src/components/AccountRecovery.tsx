"use client";

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { createClient, createRecoveryClient } from '@/lib/supabase/client';
import { passwordError, recoveryTokens } from '@/lib/member-journey';

export function EmailHelpForm({kind}: {kind: 'recovery' | 'confirmation'}) {
  const [busy,setBusy] = useState(false);
  const [remaining,setRemaining] = useState(0);
  const [message,setMessage] = useState('');
  useEffect(() => {
    if (!remaining) return;
    const timer = setTimeout(() => setRemaining(value => value-1),1000);
    return () => clearTimeout(timer);
  },[remaining]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || remaining) return;
    const email = String(new FormData(event.currentTarget).get('email') || '').trim();
    setBusy(true); setMessage('');
    try {
      const result = kind === 'recovery'
        ? await createRecoveryClient().auth.resetPasswordForEmail(email,{redirectTo:`${location.origin}/reset-password`})
        : await createClient().auth.resend({type:'signup',email,options:{emailRedirectTo:`${location.origin}/login`}});
      if (result.error && ['over_email_send_rate_limit','over_request_rate_limit'].includes(result.error.code || '')) {
        setMessage('Codsiyo badan ayaa dhacay. Sug daqiiqad kadibna isku day.');
        setRemaining(60);
      } else if (result.error && !['user_not_found','email_not_confirmed'].includes(result.error.code || '')) {
        setMessage('Email-ka hadda lama diri karo. Fadlan mar kale isku day ama la xiriir support@xis.so.');
      } else {
        setMessage(kind === 'recovery'
          ? 'Haddii email-kan leeyahay akoon, fariinta beddelka furaha sirta ah ayaa loo diray. Eeg Inbox iyo Spam/Junk.'
          : 'Haddii email-kan sugayo xaqiijin, fariin cusub ayaa loo diray. Eeg Inbox iyo Spam/Junk.');
        setRemaining(60);
      }
    } catch { setMessage('Xiriirka server-ka ma shaqaynayo. Fadlan mar kale isku day.'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="panel" style={{maxWidth:480,margin:'40px auto'}}>
    <h1>{kind === 'recovery' ? 'Ma illowday furaha sirta ah?' : 'Dib u dir email-ka xaqiijinta'}</h1>
    <p>{kind === 'recovery' ? 'Geli email-ka akoonkaaga si aad u hesho link aad fure cusub ku dejisato.' : 'Geli email-kii aad isku diiwaangelisay. Haddii aad hore u xaqiijisay, si toos ah u soo gal.'}</p>
    <div className="field"><label htmlFor="help-email">Email</label><input id="help-email" name="email" type="email" autoComplete="email" maxLength={254} required /></div>
    <button className="btn btn-primary" disabled={busy || remaining > 0} style={{marginTop:16}}>{busy ? 'Waa la dirayaa…' : remaining ? `Sug ${remaining} ilbiriqsi` : 'Dir email-ka'}</button>
    {message && <p role="status" className="notice">{message}</p>}
    <p><Link href="/login">Ku noqo gelitaanka</Link></p>
    <p><Link href={kind === 'recovery' ? '/resend-confirmation' : '/forgot-password'}>{kind === 'recovery' ? 'Ma helin email-ka xaqiijinta?' : 'Ma illowday furaha sirta ah?'}</Link></p>
  </form>;
}

export function ResetPasswordForm() {
  const [ready,setReady] = useState(false);
  const [checking,setChecking] = useState(true);
  const [busy,setBusy] = useState(false);
  const [complete,setComplete] = useState(false);
  const [message,setMessage] = useState('');
  useEffect(() => {
    let mounted = true;
    async function check() {
      try {
        // Read the link before the client starts: it discards fragments it does not recognise.
        const hash = location.hash;
        const tokens = recoveryTokens(hash);
        const auth = createClient().auth;
        if (hash && !tokens) { if (mounted) setChecking(false); return; }
        if (tokens) {
          const {error} = await auth.setSession(tokens);
          if (error) { if (mounted) setChecking(false); return; }
          history.replaceState(null,'',location.pathname);
        }
        const {data,error} = await auth.getUser();
        if (mounted) { setReady(!!data.user && !error); setChecking(false); }
      } catch { if(mounted) setChecking(false); }
    }
    void check();
    return () => { mounted=false; };
  },[]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if(busy || !ready) return;
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') || '');
    const error = passwordError(password,String(form.get('confirmation') || ''));
    if(error) { setMessage(error); return; }
    setBusy(true); setMessage('');
    try {
      const {error} = await createClient().auth.updateUser({password});
      if(error) { setMessage('Furaha lama beddelin. Adeegso fure ka xoog badan ama codso link cusub.'); return; }
      await createClient().auth.signOut({scope:'local'});
      setComplete(true); setReady(false);
    } catch { setMessage('Xiriirka server-ka ma shaqaynayo. Fadlan mar kale isku day.'); }
    finally { setBusy(false); }
  }
  return <section className="panel" style={{maxWidth:480,margin:'40px auto'}}><h1>Deji fure sir ah oo cusub</h1>
    {checking ? <p role="status">Link-ga ayaa la hubinayaa…</p> : complete ? <><p role="status">Furaha sirta ah waa la beddelay. Hadda ku soo gal furaha cusub.</p><Link href="/login">Soo gal</Link></> : !ready ? <><p role="alert">Link-gu wuu dhacay ama ma shaqaynayo. Codso link cusub.</p><Link href="/forgot-password">Codso link cusub</Link></> : <form onSubmit={submit}>
      <div className="field"><label htmlFor="new-password">Furaha cusub</label><input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} required /></div>
      <div className="field"><label htmlFor="confirm-password">Ku celi furaha cusub</label><input id="confirm-password" name="confirmation" type="password" autoComplete="new-password" minLength={8} required /></div>
      <button className="btn btn-primary" disabled={busy} style={{marginTop:16}}>{busy ? 'Waa la kaydinayaa…' : 'Kaydi furaha cusub'}</button>
      {message && <p role="alert" className="notice">{message}</p>}
    </form>}
  </section>;
}
