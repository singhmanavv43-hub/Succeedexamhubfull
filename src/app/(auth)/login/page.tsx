import Link from 'next/link';
import AuthFrame from '@/components/AuthFrame';
import LoginForm from '@/components/LoginForm';
export default function Login({ searchParams }: { searchParams: { next?: string; error?: string } }) {
  return (
    <AuthFrame title="Wapas aao 👋" sub="Login karke apna streak bachao.">
      {searchParams.error && <p className="mb-3 rounded-lg bg-bad/10 p-2.5 text-sm text-bad">Link expire ho gaya ya galat hai. Dobara try karo.</p>}
      <LoginForm next={searchParams.next ?? '/dashboard'} />
      <div className="mt-4 flex justify-between text-sm"><Link href="/forgot" className="text-mute hover:text-ink">Password bhool gaye?</Link><Link href="/register" className="text-volt">Naya account</Link></div>
    </AuthFrame>
  );
}
