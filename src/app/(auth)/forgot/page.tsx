import Link from 'next/link';
import AuthFrame from '@/components/AuthFrame';
import AuthForm from '@/components/AuthForm';
import { forgot } from '../actions';
export default function Forgot() {
  return (
    <AuthFrame title="Password reset" sub="Email daalo, hum reset link bhejenge.">
      <AuthForm action={forgot} submit="Reset link bhejo"><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" /></AuthForm>
      <p className="mt-4 text-sm"><Link href="/login" className="text-volt">← Login par wapas</Link></p>
    </AuthFrame>
  );
}
