import Link from 'next/link';
import AuthFrame from '@/components/AuthFrame';
import AuthForm from '@/components/AuthForm';
import { signUp } from '../actions';
export default function Register() {
  return (
    <AuthFrame title="Lab join karo 🧪" sub="Email verify hone ke baad hi login hoga.">
      <AuthForm action={signUp} submit="Account banao">
        <label className="label" htmlFor="name">Naam</label><input id="name" name="name" required minLength={2} autoComplete="name" className="input" />
        <label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className="input" />
        <label className="label" htmlFor="password">Password (8+ characters)</label><input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" />
      </AuthForm>
      <p className="mt-4 text-sm text-mute">Pehle se account hai? <Link href="/login" className="text-volt">Login</Link></p>
    </AuthFrame>
  );
}
