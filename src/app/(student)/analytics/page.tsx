import { studentData } from '@/lib/data';
import { TrendChart, SimpleBars, ActivityChart } from '@/components/charts';
import { Stat, Empty } from '@/components/ui';
import { gradeFor } from '@/lib/data';
import { supabaseServer } from '@/lib/supabase/server';

export default async function Analytics() {
  const d = await studentData(), sb = supabaseServer();
  const done = [...d.attempts].reverse();
  const { data: times } = await sb.from('attempt_answers').select('time_spent_s, questions(subject), attempts!inner(user_id,status)').eq('attempts.status', 'submitted').gt('time_spent_s', 0).limit(2000);
  const tm: Record<string, { s: number; n: number }> = {};
  (times ?? []).forEach((r: any) => { const k = r.questions?.subject ?? 'General'; (tm[k] ??= { s: 0, n: 0 }).s += r.time_spent_s; tm[k].n++; });
  const timeData = Object.entries(tm).map(([label, v]) => ({ label, sec: Math.round(v.s / v.n) }));
  const trend = done.map((a, i) => ({ label: `T${i + 1}`, Score: a.max_score ? Math.max(0, Math.round((Number(a.score) / Number(a.max_score)) * 100)) : 0, Accuracy: Number(a.accuracy ?? 0) }));
  const week = (n: number) => d.activity.filter((a) => +new Date(a.day) > Date.now() - n * 864e5).reduce((s, a) => ({ q: s.q + a.questions, c: s.c + a.correct, xp: s.xp + a.xp }), { q: 0, c: 0, xp: 0 });
  const w = week(7), m = week(30);
  const days = [...Array(30)].map((_, i) => { const dt = new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10); const r = d.activity.find((a) => a.day === dt); return { day: dt.slice(5), questions: r?.questions ?? 0, correct: r?.correct ?? 0 }; });
  return (
    <div className="space-y-5">
      <h1 className="h-display text-3xl">Performance Analytics</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Overall grade" value={gradeFor(d.insight.mastery)} sub={`Mastery ${d.insight.mastery}%`} /><Stat label="Is hafte" value={`${w.q} Q`} sub={`${w.q ? Math.round((w.c / w.q) * 100) : 0}% accuracy · ${w.xp} XP`} /><Stat label="Is mahine" value={`${m.q} Q`} sub={`${m.q ? Math.round((m.c / m.q) * 100) : 0}% accuracy`} /><Stat label="Improvement" value={`${d.insight.trend >= 0 ? '+' : ''}${d.insight.trend} pts`} sub="pehle vs baad ke tests" /></div>
      {trend.length ? <section className="card"><h2 className="h-display mb-2 text-lg">Previous examination comparison</h2><TrendChart data={trend} lines={[{ key: 'Score', name: 'Score %', color: 'rgb(var(--volt))' }, { key: 'Accuracy', name: 'Accuracy %', color: 'rgb(var(--plasma))' }]} /></section> : <Empty>Charts ke liye kuch tests do.</Empty>}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card"><h2 className="h-display mb-2 text-lg">Subject-wise accuracy</h2>{d.insight.subjects.length ? <SimpleBars data={d.insight.subjects.map((s) => ({ label: s.subject, accuracy: s.accuracy }))} dataKey="accuracy" name="Accuracy" unit="%" /> : <Empty>Data nahi.</Empty>}</section>
        <section className="card"><h2 className="h-display mb-2 text-lg">Avg time per question (sec)</h2>{timeData.length ? <SimpleBars data={timeData} dataKey="sec" name="Seconds" color="rgb(var(--plasma))" unit="s" /> : <Empty>Data nahi.</Empty>}</section>
      </div>
      <section className="card"><h2 className="h-display mb-2 text-lg">Daily progress (30 din)</h2><ActivityChart data={days} /></section>
    </div>
  );
}
