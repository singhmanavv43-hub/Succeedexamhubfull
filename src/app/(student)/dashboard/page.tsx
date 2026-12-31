import Link from 'next/link';
import { Flame, Target, CheckCircle2, XCircle, BookOpen, Zap, TrendingUp, TrendingDown, Info } from 'lucide-react';
import { getProfile } from '@/components/Shell';
import { studentData, gradeFor } from '@/lib/data';
import { levelProgress, ACHIEVEMENTS, MOTIVATION } from '@/lib/xp';
import { Stat, Ring, Bar, tone, Empty } from '@/components/ui';
import { ActivityChart } from '@/components/charts';
import { daysLeft } from '@/lib/util';

export default async function Dashboard() {
  const [p, d] = await Promise.all([getProfile(), studentData()]);
  const { insight: b, qual, totals } = d, lv = levelProgress(p.xp);
  const acc = totals.answered ? Math.round((totals.correct / totals.answered) * 100) : 0;
  const hour = new Date().getUTCHours() + 5.5, greet = hour % 24 < 12 ? 'Good morning' : hour % 24 < 18 ? 'Good afternoon' : 'Good evening';
  const days = [...Array(14)].map((_, i) => { const dt = new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10); const r = d.activity.find((a) => a.day === dt); return { day: dt.slice(5), questions: r?.questions ?? 0, correct: r?.correct ?? 0 }; });
  const upcoming = d.categories.filter((c) => c.exam_date && daysLeft(c.exam_date)! >= 0).sort((a, b) => +new Date(a.exam_date!) - +new Date(b.exam_date!)).slice(0, 3);
  return (
    <div className="space-y-5">
      <section className="card relative overflow-hidden border-volt/30 animate-rise">
        <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-plasma/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="min-w-[240px] flex-1">
            <p className="text-sm text-mute">{greet},</p><h1 className="h-display text-3xl sm:text-4xl">{p.name} 👋</h1>
            <p className="mt-1 text-sm text-mute">{MOTIVATION[new Date().getDate() % MOTIVATION.length]}</p>
            <div className="mt-4 flex flex-wrap gap-2"><Link href="/tests" className="btn-primary">Mock test do</Link><Link href="/practice" className="btn-ghost"><Zap className="size-4" />Daily Practice</Link></div>
          </div>
          <div className="flex items-center gap-4"><Ring pct={b.mastery} label="Mastery" size={130} />
            <div className="text-sm"><div className="text-mute">Grade</div><div className="h-display text-4xl text-volt">{gradeFor(b.mastery)}</div></div></div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="🔥 Daily streak" value={`${d.streak} din`} accent />
        <Stat label="⚡ Level / XP" value={`Lv ${lv.level}`} sub={`${p.xp} XP · ${lv.need - lv.into} to next`} />
        <Stat label="Questions attempted" value={totals.answered} sub={`${b.subjects.length} subjects studied`} />
        <Stat label="Accuracy" value={`${acc}%`} sub={`${totals.correct} sahi · ${totals.answered - totals.correct} galat`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card lg:col-span-2"><h2 className="h-display mb-2 text-lg">Daily learning activity <span className="text-xs font-normal text-mute">(14 din)</span></h2><ActivityChart data={days} /></section>
        <section className="card">
          <div className="flex items-center justify-between"><h2 className="h-display text-lg">Qualification estimate</h2><span className="chip">Indicative</span></div>
          {qual.ready ? (<>
            <div className="mt-3 text-center"><div className="h-display text-5xl text-volt">{qual.low}–{qual.high}%</div><div className="text-xs text-mute">best guess ≈ {qual.mid}% · {qual.n} verified mocks</div></div>
            <div className="mt-3 flex items-center justify-center gap-1 text-xs">{b.trend >= 0 ? <TrendingUp className="size-3.5 text-ok" /> : <TrendingDown className="size-3.5 text-bad" />}Recent trend {b.trend >= 0 ? '+' : ''}{b.trend} pts</div>
          </>) : <p className="mt-3 text-sm text-mute">Estimate dikhane ke liye {qual.needed} aur verified exam-mode mock chahiye ({qual.n}/3 ho chuke).</p>}
          <p className="mt-3 flex gap-1.5 rounded-lg bg-raised p-2.5 text-[11px] text-mute"><Info className="mt-0.5 size-3.5 shrink-0" />Ye guarantee nahi hai. Sirf tumhare practice data (scores, accuracy, consistency) par based ek andaza hai, jisme uncertainty hai. Asli result kai aur cheezon par depend karta hai.</p>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="card"><h2 className="h-display mb-3 text-lg">Subject-wise</h2>
          {b.subjects.length ? <div className="space-y-3">{[...b.subjects].reverse().map((s) => <div key={s.subject}><div className="mb-1 flex justify-between text-sm"><span>{s.subject}</span><b>{s.accuracy}%</b></div><Bar pct={s.accuracy} tone={tone(s.accuracy)} /></div>)}</div> : <Empty>Pehla test do, phir subjects yahan dikhenge.</Empty>}</section>
        <section className="card"><h2 className="h-display mb-3 text-lg">Weak & strong topics</h2>
          {b.weak.length + b.strong.length ? <div className="space-y-2 text-sm">{b.weak.map((t) => <div key={t.topic} className="flex justify-between rounded-lg bg-bad/10 px-3 py-2"><span>{t.topic}</span><b className="text-bad">{t.accuracy}%</b></div>)}{b.strong.map((t) => <div key={t.topic} className="flex justify-between rounded-lg bg-ok/10 px-3 py-2"><span>{t.topic}</span><b className="text-ok">{t.accuracy}%</b></div>)}</div> : <Empty>Topic-wise data ke liye kam se kam 3 questions/topic attempt karo.</Empty>}
          <Link href="/brain" className="mt-3 inline-block text-sm text-volt">Knowledge Brain kholo →</Link></section>
        <section className="card"><h2 className="h-display mb-3 text-lg">Upcoming exams</h2>
          {upcoming.length ? <div className="space-y-2">{upcoming.map((c) => <div key={c.id} className="flex items-center justify-between rounded-xl bg-raised px-3 py-2.5"><div><b>{c.name}</b><div className="text-xs text-mute">{c.exam_date}</div></div><div className="text-right"><div className="h-display text-2xl text-plasma">{daysLeft(c.exam_date)}</div><div className="text-[10px] text-mute">din bache</div></div></div>)}</div> : <Empty>Admin ne abhi exam dates set nahi ki hain.</Empty>}</section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card"><h2 className="h-display mb-3 text-lg">Recent tests</h2>
          {d.attempts.length ? <div className="divide-y divide-line">{d.attempts.slice(0, 5).map((a) => <Link key={a.id} href={`/results/${a.id}`} className="flex items-center justify-between py-2.5 text-sm hover:text-volt"><div><div>{a.tests?.title}</div><div className="text-xs text-mute">{a.mode === 'exam' ? '✅ Verified exam' : 'Practice'} · {a.submitted_at?.slice(0, 10)}</div></div><div className="text-right"><b>{a.score}/{a.max_score}</b><div className="text-xs text-mute">{a.accuracy}% acc</div></div></Link>)}</div> : <Empty>Abhi koi test nahi diya.</Empty>}</section>
        <section className="card"><h2 className="h-display mb-3 text-lg">Achievements</h2>
          <div className="grid gap-2 sm:grid-cols-2">{Object.entries(ACHIEVEMENTS).map(([k, a]) => { const got = d.achievements.includes(k) || (k === 'streak7' && d.streak >= 7); return <div key={k} className={`flex items-center gap-3 rounded-xl border p-2.5 ${got ? 'border-warn/60 bg-warn/10' : 'border-line opacity-50'}`}><span className="text-2xl">{a.icon}</span><div><div className="text-sm font-semibold">{a.name}</div><div className="text-[11px] text-mute">{a.desc}</div></div></div>; })}</div></section>
      </div>
    </div>
  );
}
