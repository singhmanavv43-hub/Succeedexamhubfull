import { Brain, TrendingUp, TrendingDown, Sparkles, Info } from 'lucide-react';
import { studentData } from '@/lib/data';
import { Ring, Bar, tone, Empty } from '@/components/ui';

export default async function BrainPage() {
  const d = await studentData(), b = d.insight;
  const topics = [...d.stats].filter((s) => s.accuracy != null).sort((a, c) => a.accuracy! - c.accuracy!);
  return (
    <div className="space-y-5">
      <div><h1 className="h-display flex items-center gap-2 text-3xl"><Brain className="size-7 text-volt" />Knowledge Brain</h1><p className="text-sm text-mute">Tumhare asli attempts se bana personalised learning overview.</p></div>
      {!d.stats.length ? <Empty>Abhi data nahi hai. Ek test do — Brain apne-aap seekhna shuru kar dega.</Empty> : (<>
        <div className="grid gap-4 lg:grid-cols-3">
          <section className="card flex items-center gap-5"><Ring pct={b.mastery} size={130} label="Mastery" /><div className="space-y-1 text-sm"><div>Trend: <b className={b.trend >= 0 ? 'text-ok' : 'text-bad'}>{b.trend >= 0 ? <TrendingUp className="inline size-4" /> : <TrendingDown className="inline size-4" />} {b.trend >= 0 ? '+' : ''}{b.trend} pts</b></div><div>Consistency: <b>{b.consistency}%</b></div><div>Streak: <b>{d.streak} din</b></div></div></section>
          <section className="card lg:col-span-2"><h2 className="h-display mb-2 flex items-center gap-2 text-lg"><Sparkles className="size-4 text-plasma" />Personalised suggestions</h2><ul className="space-y-2 text-sm">{b.recommendations.map((r, i) => <li key={i} className="rounded-xl bg-raised p-3">{r}</li>)}</ul></section>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="card"><h2 className="h-display mb-3 text-lg">Revision zaroori hai</h2>{b.weak.length ? <div className="space-y-3">{b.weak.map((t) => <div key={t.topic}><div className="mb-1 flex justify-between text-sm"><span>{t.topic} <span className="text-xs text-mute">· {t.subject}</span></span><b className="text-bad">{t.accuracy}%</b></div><Bar pct={t.accuracy!} tone="bad" /></div>)}</div> : <p className="text-sm text-mute">Koi bada weak topic nahi mila 🎉</p>}</section>
          <section className="card"><h2 className="h-display mb-3 text-lg">Strong topics</h2>{b.strong.length ? <div className="space-y-3">{b.strong.map((t) => <div key={t.topic}><div className="mb-1 flex justify-between text-sm"><span>{t.topic}</span><b className="text-ok">{t.accuracy}%</b></div><Bar pct={t.accuracy!} tone="ok" /></div>)}</div> : <p className="text-sm text-mute">Abhi koi topic 75%+ nahi hai — jaldi hoga.</p>}</section>
        </div>
        <section className="card"><h2 className="h-display mb-3 text-lg">Saare topics</h2><div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">{topics.map((t) => <div key={t.subject + t.topic}><div className="mb-1 flex justify-between text-sm"><span>{t.topic} <span className="text-xs text-mute">({t.answered}Q)</span></span><b>{t.accuracy}%</b></div><Bar pct={t.accuracy!} tone={tone(t.accuracy!)} /></div>)}</div></section>
        <p className="flex gap-2 text-xs text-mute"><Info className="mt-0.5 size-4 shrink-0" />Ye insights simple statistics par based hain (accuracy, speed, consistency), koi guarantee nahi. Jitna zyada practice, utne behtar insights.</p></>)}
    </div>
  );
}
