import AuthFrame from '@/components/AuthFrame';
import AuthForm from '@/components/AuthForm';
import { resetPassword } from '../actions';
export default function Reset() {
  return (
    <AuthFrame title="Naya password" sub="Kam se kam 8 characters.">
      <AuthForm action={resetPassword} submit="Password badlo"><label className="label" htmlFor="password">Naya password</label><input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" /></AuthForm>
    </AuthFrame>
  );
}
