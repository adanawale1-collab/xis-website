import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token_hash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type');
  if(token_hash && (type === 'signup' || type === 'recovery')) {
    const {error} = await (await createServerSupabaseClient()).auth.verifyOtp({token_hash,type});
    if(!error) return NextResponse.redirect(new URL(type === 'recovery' ? '/reset-password' : '/member',url.origin),303);
  }
  return NextResponse.redirect(new URL('/login?auth_error=expired',url.origin),303);
}
