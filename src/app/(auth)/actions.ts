'use server';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { z } from 'zod';
import { supabaseServer } from '@/lib/supabase/server';

const email = z.string().trim().toLowerCase().email('Sahi email daalo');
const password = z.string().min(8, 'Password kam se kam 8 character ka ho').max(72);
export type FormState = { error?: string; ok?: string } | undefined;
const origin = () => process.env.NEXT_PUBLIC_SITE_URL ?? headers().get('origin') ?? 'http://localhost:3000';
const safeNext = (n: FormDataEntryValue | null) => (typeof n === 'string' && n.startsWith('/') && !n.startsWith('//') ? n : '/dashboard');

export async function signUp(_: FormState, f: FormData): Promise<FormState> {
  const r = z.object({ name: z.string().trim().min(2, 'Naam likho').max(60), email, password }).safeParse(Object.fromEntries(f));
  if (!r.success) return { error: r.error.issues[0].message };
  const { error } = await supabaseServer().auth.signUp({ email: r.data.email, password: r.data.password, options: { data: { name: r.data.name }, emailRedirectTo: `${origin()}/auth/callback` } });
  if (error) return { error: error.message };
  redirect(`/verify?email=${encodeURIComponent(r.data.email)}`);
}
export async function signIn(_: FormState, f: FormData): Promise<FormState> {
  const r = z.object({ email, password: z.string().min(1) }).safeParse(Object.fromEntries(f));
  if (!r.success) return { error: r.error.issues[0].message };
  const { error } = await supabaseServer().auth.signInWithPassword(r.data);
  if (error) return { error: error.message.includes('Email not confirmed') ? 'Pehle email verify karo (inbox check karo).' : 'Email ya password galat hai.' };
  return { ok:safeNext(f.get('next')(safeNext(f.get('next'))};
}
export async function forgot(_: FormState, f: FormData): Promise<FormState> {
  const r = email.safeParse(f.get('email'));
  if (!r.success) return { error: r.error.issues[0].message };
  await supabaseServer().auth.resetPasswordForEmail(r.data, { redirectTo: `${origin()}/auth/callback?next=/reset` });
  return { ok: 'Agar ye email registered hai to reset link bhej diya gaya hai.' };
}
export async function resetPassword(_: FormState, f: FormData): Promise<FormState> {
  const r = password.safeParse(f.get('password'));
  if (!r.success) return { error: r.error.issues[0].message };
  const { error } = await supabaseServer().auth.updateUser({ password: r.data });
  if (error) return { error: error.message };
  redirect('/dashboard');
}
export async function resendVerification(_: FormState, f: FormData): Promise<FormState> {
  const r = email.safeParse(f.get('email'));
  if (!r.success) return { error: r.error.issues[0].message };
  const { error } = await supabaseServer().auth.resend({ type: 'signup', email: r.data });
  return error ? { error: error.message } : { ok: 'Verification email dobara bhej diya.' };
}
export async function signOut() { await supabaseServer().auth.signOut(); redirect('/login'); }
