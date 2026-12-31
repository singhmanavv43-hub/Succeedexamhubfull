import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Brain, Trophy, FileUp, Timer, Flame, ShieldCheck } from 'lucide-react';
import Logo from '@/components/Logo';
import ThemeToggle from '@/components/ThemeToggle';
import { supabaseServer } from '@/lib/supabase/server';

const F = [[Timer, 'Real CBT interface', 'Timer, palette, mark for review, auto-save aur refresh-recovery.'], [FileUp, 'PDF → Test', 'Admin PDF upload kare, diagrams aur equations ke saath CBT ban jaye (OCR bhi).'], [Brain, 'Knowledge Brain', 'Weak topics, revision list aur indicative qualification range.'], [Trophy, 'All-India Rank', 'Sirf verified exam attempts se ranking. XP alag.'], [Flame, 'Streaks & XP', 'Levels, badges aur memes — padhai boring nahi.'], [ShieldCheck, 'Fair & private', 'Answer keys server par safe, row-level security.']] as const;

export default async function Landing() {
  const { data: { user } } = await supabaseServer().auth.getUser();
  if (user) redirect('/dashboard');
  return (
    <div className="mx-auto max-w-6xl px-5">
      <header className="flex items-center justify-between py-5"><Logo /><div className="flex items-center gap-2"><ThemeToggle /><Link href="/login" className="btn-ghost">Login</Link><Link href="/register" className="btn-primary">Start free</Link></div></header>
      <section className="py-20 text-center animate-rise">
        <span className="chip">NEET · JEE · CUET · UPSC · SSC · Railway</span>
        <h1 className="h-display mx-auto mt-5 max-w-3xl text-5xl leading-[1.05] sm:text-7xl">Exam ki <span className="text-volt">lab</span>.<br />Rank ka <span className="text-plasma">game</span>.</h1>
        <p className="mx-auto mt-5 max-w-xl text-mute">Asli CBT jaisa mock-test experience, jisme har galti ek data-point hai aur har din ek XP.</p>
        <div className="mt-8 flex justify-center gap-3"><Link href="/register" className="btn-primary">Account banao</Link><Link href="/login" className="btn-ghost">Mere paas account hai</Link></div>
      </section>
      <section className="grid gap-4 pb-20 sm:grid-cols-2 lg:grid-cols-3">
        {F.map(([Icon, t, d]) => <div key={t} className="card transition hover:-translate-y-1 hover:border-volt/60"><Icon className="size-6 text-volt" /><h3 className="h-display mt-3 text-lg">{t}</h3><p className="mt-1 text-sm text-mute">{d}</p></div>)}
      </section>
      <footer className="border-t border-line py-6 text-xs text-mute">Succeed Exam Lab ek independent practice platform hai. Ye kisi sarkari pariksha ki official website nahi hai. Qualification estimates sirf indicative hain.</footer>
    </div>
  );
}
