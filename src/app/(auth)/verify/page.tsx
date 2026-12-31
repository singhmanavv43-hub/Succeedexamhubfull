import Link from 'next/link';
import AuthFrame from '@/components/AuthFrame';
import AuthForm from '@/components/AuthForm';
import { resendVerification } from '../actions';
export default function Verify({ searchParams }: { searchParams: { email?: string } }) {
  return (
    <AuthFrame title="Inbox check karo 📬" sub={`Verification link ${searchParams.email ?? 'tumhare email'} par bheja gaya hai.`}>
      <AuthForm action={resendVerification} submit="Link dobara bhejo" hidden={{ email: searchParams.email ?? '' }}><p className="text-sm text-mute">Link par click karte hi tum login ho jaoge. Spam folder bhi dekh lo.</p></AuthForm>
      <p className="mt-4 text-sm"><Link href="/login" className="text-volt">Login</Link></p>
    </AuthFrame>
  );
}
