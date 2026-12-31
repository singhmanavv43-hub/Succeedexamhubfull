import { redirect } from 'next/navigation';
import { supabaseServer } from './supabase/server';
export async function requireAdmin() {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  const { data } = await sb.from('profiles').select('role').eq('id', user.id).single();
  if (data?.role !== 'admin') redirect('/dashboard');
  return { sb, user };
}
