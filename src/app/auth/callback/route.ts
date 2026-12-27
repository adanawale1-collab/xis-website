import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { safeAuthNext } from '@/lib/member-journey';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  if (code) {
    const {error} = await (await createServerSupabaseClient()).auth.exchangeCodeForSession(code);
    if(!error) return NextResponse.redirect(new URL(safeAuthNext(url.searchParams.get('next')),url.origin),303);
  }
  return NextResponse.redirect(new URL('/login?auth_error=expired',url.origin),303);
}
