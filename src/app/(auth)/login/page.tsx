import Link from 'next/link';
import AuthFrame from '@/components/AuthFrame';
import AuthForm from '@/components/AuthForm';
import { signIn } from '../actions';
export default function Login({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  return (
    <AuthFrame title="Wapas aao 👋" sub="Login karke apna streak bachao.">
      {searchParams.error && <p className="mb-3 rounded-lg bg-bad/10 p-2.5 text-sm text-bad">Link expire ho gaya ya galat hai. Dobara try karo.</p>}
      <AuthForm action={signIn} submit="Login" hidden={{ next: searchParams.next ?? '/dashboard' }}>
        <label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="input" />
        <label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </AuthForm>
      <div className="mt-4 flex justify-between text-sm"><Link href="/forgot" className="text-mute hover:text-ink">Password bhool gaye?</Link><Link href="/register" className="text-volt">Naya account</Link></div>
    </AuthFrame>
  );
}
