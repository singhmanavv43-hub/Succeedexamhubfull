'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const safe = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    const f = new FormData(e.currentTarget);
    const { error } = await supabaseBrowser().auth.signInWithPassword({ email: String(f.get('email')).trim().toLowerCase(), password: String(f.get('password')) });
    if (error) { setErr(error.message.includes('Email not confirmed') ? 'Pehle email verify karo (inbox check karo).' : error.message.includes('Invalid login') ? 'Email ya password galat hai.' : error.message); setBusy(false); return; }
    router.replace(safe); router.refresh();
  }
  return (
    <form onSubmit={onSubmit}>
      <label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="input" />
      <label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      {err && <p role="alert" className="mt-3 rounded-lg bg-bad/10 p-2.5 text-sm text-bad">{err}</p>}
      <button className="btn-primary mt-5 w-full" disabled={busy}>{busy ? 'Ruko…' : 'Login'}</button>
    </form>
  );
}
