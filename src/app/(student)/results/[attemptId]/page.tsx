import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Bookmark, Clock } from 'lucide-react';
import { supabaseServer } from '@/lib/supabase/server';
import { publicUrl, fmtTime } from '@/lib/util';
import { toggleBookmark } from '../../actions';
import MathText from '@/components/MathText';
import { Ring, Stat } from '@/components/ui';
import { SimpleBars } from '@/components/charts';
import type { ReviewRow } from '@/lib/types';

export default async function Result({ params }: { params: { attemptId: string } }) {
  const sb = supabaseServer();
  const { data: at } = await sb.from('attempts').select('*, tests(title,pos_marks,neg_marks)').eq('id', params.attemptId).maybeSingle();
  if (!at || at.status !== 'submitted') notFound();
  const [{ data: rev }, { data: bms }, { data: memes }, { data: lb }] = await Promise.all([
    sb.rpc('attempt_review', { p_attempt: at.id }), sb.from('bookmarks').select('question_id'),
    sb.from('memes').select('kind,storage_path').eq('active', true),
    at.verified ? sb.rpc('leaderboard_score', { p_period: 'all', p_category: null, p_limit: 1000 }) : Promise.resolve({ data: null }),
  ]);
  const rows = (rev ?? []) as ReviewRow[], saved = new Set((bms ?? []).map((b) => b.question_id));
  const pct = at.max_score ? Math.max(0, Math.round((Number(at.score) / Number(at.max_score)) * 100)) : 0;
  const { data: { user } } = await sb.auth.getUser();
  const myRank = (lb as { rank: number; user_id: string }[] | null)?.find((r) => r.user_id === user!.id)?.rank;
  const good = pct >= 60, pool = (memes ?? []).filter((m) => m.kind === (good ? 'right' : 'wrong'));
  const pick = pool.length ? pool[at.id.charCodeAt(0) % pool.length] : null;
  const bySub = Object.values(rows.reduce((m, r) => { const e = (m[r.subject] ??= { label: r.subject, c: 0, n: 0 }); if (r.selected != null) { e.n++; if (r.is_correct) e.c++; } return m; }, {} as Record<string, { label: string; c: number; n: number }>)).map((e) => ({ label: e.label, accuracy: e.n ? Math.round((e.c / e.n) * 100) : 0 }));
  const slowest = [...rows].sort((a, b) => b.time_spent_s - a.time_spent_s).slice(0, 1)[0];
  return (
    <div className="space-y-5">
      <Link href="/dashboard" className="text-sm text-mute hover:text-ink">← Dashboard</Link>
      <section className="card animate-rise text-center">
        <div className="flex justify-center gap-2"><span className="chip">{at.tests.title}</span><span className={`chip ${at.verified ? '!border-ok !text-ok' : ''}`}>{at.verified ? '✅ Verified exam attempt' : at.mode === 'practice' ? 'Practice attempt (ranking me nahi)' : 'Late submit — unverified'}</span></div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-8"><Ring pct={pct} size={150} label="score" /><div><div className="h-display text-6xl">{at.score}<span className="text-2xl text-mute"> / {at.max_score}</span></div>{myRank && <div className="mt-1 text-volt">All-India Rank #{myRank}</div>}</div></div>
        <div className="mt-5 flex justify-center">{pick ? <img src={publicUrl('memes', pick.storage_path)} alt="" className="max-h-52 rounded-2xl" /> : <div className="animate-pop rounded-2xl bg-raised px-6 py-4"><div className="text-5xl">{good ? '🏆' : '💪'}</div><div className="mt-1 font-semibold">{good ? 'Shandaar performance!' : 'Ye sirf shuruaat hai — galtiyon se XP kamao.'}</div></div>}</div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Sahi" value={<span className="text-ok">{at.correct}</span>} sub={`+${(at.correct ?? 0) * at.tests.pos_marks}`} /><Stat label="Galat" value={<span className="text-bad">{at.wrong}</span>} sub={`−${(at.wrong ?? 0) * at.tests.neg_marks} negative`} /><Stat label="Skipped" value={at.skipped} /><Stat label="Accuracy" value={`${at.accuracy}%`} sub={<><Clock className="inline size-3" /> {fmtTime(at.time_spent_s ?? 0)}</> as unknown as string} /></div>
      {bySub.length > 0 && <section className="card"><h2 className="h-display mb-2 text-lg">Subject-wise accuracy</h2><SimpleBars data={bySub} dataKey="accuracy" name="Accuracy" unit="%" /></section>}
      {slowest && slowest.time_spent_s > 0 && <p className="text-xs text-mute">Sabse zyada time: Q{slowest.qpos} ({slowest.time_spent_s}s) — {slowest.topic}</p>}
      <h2 className="h-display text-xl">Question-wise review</h2>
      <div className="space-y-4">{rows.map((r) => (
        <article key={r.question_id} className="card">
          <div className="mb-2 flex flex-wrap items-center gap-2"><b>Q{r.qpos}</b><span className="chip">{r.topic}</span>
            <span className={`chip ${r.selected == null ? '' : r.is_correct ? '!border-ok !text-ok' : '!border-bad !text-bad'}`}>{r.selected == null ? 'Skipped' : r.is_correct ? 'Sahi' : 'Galat'}</span><span className="text-xs text-mute">{r.time_spent_s}s</span>
            <form action={toggleBookmark} className="ml-auto"><input type="hidden" name="question" value={r.question_id} /><input type="hidden" name="tags" value={r.is_correct ? '' : 'incorrect'} />
              <button className="btn-ghost !px-3 !py-1.5 text-xs"><Bookmark className={`size-3.5 ${saved.has(r.question_id) ? 'fill-current text-warn' : ''}`} />{saved.has(r.question_id) ? 'Saved' : 'Bookmark'}</button></form></div>
          <MathText text={r.body} />
          {r.image_paths.map((p) => <img key={p} src={publicUrl('question-images', p)} alt="Diagram" className="mt-3 max-h-72 rounded-lg border border-line bg-white" />)}
          <div className="mt-3 grid gap-2 sm:grid-cols-2">{r.options.map((o, k) => <div key={k} className={`rounded-xl border p-3 text-sm ${k === r.correct_index ? 'border-ok bg-ok/10' : k === r.selected ? 'border-bad bg-bad/10' : 'border-line'}`}><b>{'ABCD'[k]}.</b> <MathText text={o} />{k === r.selected && <span className="ml-1 text-xs text-mute">(tumhara)</span>}</div>)}</div>
          {r.explanation && <p className="mt-3 rounded-xl bg-raised p-3 text-sm"><b>Explanation:</b> <MathText text={r.explanation} /></p>}
        </article>))}</div>
    </div>
  );
}
