import { NextResponse, type NextRequest } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const url = req.nextUrl, code = url.searchParams.get('code');
  const next = url.searchParams.get('next') ?? '/dashboard';
  const dest = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
  if (code) {
    const { error } = await supabaseServer().auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(dest, url.origin));
  }
  return NextResponse.redirect(new URL('/login?error=1', url.origin));
}
