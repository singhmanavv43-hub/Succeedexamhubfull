'use client';
import { useFormState, useFormStatus } from 'react-dom';
import type { FormState } from '@/app/(auth)/actions';
function Submit({ children }: { children: React.ReactNode }) { const { pending } = useFormStatus(); return <button className="btn-primary mt-5 w-full" disabled={pending}>{pending ? 'Ruko…' : children}</button>; }
export default function AuthForm({ action, children, submit, hidden }: { action: (s: FormState, f: FormData) => Promise<FormState>; children: React.ReactNode; submit: string; hidden?: Record<string, string> }) {
  const [state, fn] = useFormState(action, undefined);
  return (
    <form action={fn}>
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      {children}
      {state?.error && <p role="alert" className="mt-3 rounded-lg bg-bad/10 p-2.5 text-sm text-bad">{state.error}</p>}
      {state?.ok && <p role="status" className="mt-3 rounded-lg bg-ok/10 p-2.5 text-sm text-ok">{state.ok}</p>}
      <Submit>{submit}</Submit>
    </form>
  );
}
