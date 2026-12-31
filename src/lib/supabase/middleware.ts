import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC = ['/', '/login', '/register', '/forgot', '/reset', '/auth', '/verify'];

export async function updateSession(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await sb.auth.getUser();
  const path = req.nextUrl.pathname;
  const isPublic = PUBLIC.some((p) => path === p || (p !== '/' && path.startsWith(p + '/')));
  if (!user && !isPublic) { const u = req.nextUrl.clone(); u.pathname = '/login'; u.searchParams.set('next', path); return NextResponse.redirect(u); }
  if (user && path.startsWith('/admin')) {
    const { data } = await sb.from('profiles').select('role').eq('id', user.id).single();
    if (data?.role !== 'admin') { const u = req.nextUrl.clone(); u.pathname = '/dashboard'; return NextResponse.redirect(u); }
  }
  return res;
}
