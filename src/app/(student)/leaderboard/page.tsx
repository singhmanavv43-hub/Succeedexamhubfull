import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { Empty } from '@/components/ui';
import { cx } from '@/lib/util';

type Row = { rank: number; user_id: string; name: string; best_pct?: number; avg_accuracy?: number; tests_taken?: number; accuracy?: number; answered?: number; xp?: number };
export default async function Leaderboard({ searchParams }: { searchParams: { board?: string; period?: string; cat?: string; subject?: string } }) {
  const sb = supabaseServer(), { data: { user } } = await sb.auth.getUser();
  const board = searchParams.board ?? 'score', period = searchParams.period ?? 'all';
  const [{ data: cats }, { data: subs }] = await Promise.all([sb.from('exam_categories').select('id,name').eq('active', true), sb.from('questions').select('subject').limit(500)]);
  const subjects = [...new Set((subs ?? []).map((s) => s.subject))];
  const subject = searchParams.subject ?? subjects[0];
  const { data } = board === 'xp' ? await sb.rpc('leaderboard_xp', { p_limit: 50 })
    : board === 'subject' ? await sb.rpc('leaderboard_subject', { p_subject: subject, p_period: period, p_limit: 50 })
    : await sb.rpc('leaderboard_score', { p_period: period, p_category: searchParams.cat || null, p_limit: 50 });
  const rows = (data ?? []) as Row[], mine = rows.find((r) => r.user_id === user!.id);
  const href = (o: Record<string, string | undefined>) => { const p = new URLSearchParams(Object.entries({ ...searchParams, ...o }).filter(([, v]) => v) as [string, string][]); return `/leaderboard?${p}`; };
  const pill = (on: boolean) => cx('chip', on && '!border-volt !text-volt');
  return (
    <div>
      <h1 className="h-display text-3xl">Leaderboard</h1>
      <p className="mb-4 text-sm text-mute">{board === 'xp' ? 'XP ranking engagement dikhata hai — ye exam-score ranking se alag hai.' : 'Sirf verified exam-mode attempts (deadline ke andar submit) ginti me aate hain. Practice attempts shamil nahi.'}</p>
      <div className="mb-3 flex flex-wrap gap-2"><Link href={href({ board: 'score' })} className={pill(board === 'score')}>🎯 Score (AIR)</Link><Link href={href({ board: 'subject' })} className={pill(board === 'subject')}>📘 Subject-wise</Link><Link href={href({ board: 'xp' })} className={pill(board === 'xp')}>⚡ XP</Link></div>
      {board !== 'xp' && <div className="mb-3 flex flex-wrap gap-2">{[['all', 'Overall'], ['weekly', 'Weekly'], ['monthly', 'Monthly']].map(([k, n]) => <Link key={k} href={href({ period: k })} className={pill(period === k)}>{n}</Link>)}</div>}
      {board === 'score' && <div className="mb-3 flex flex-wrap gap-2"><Link href={href({ cat: undefined })} className={pill(!searchParams.cat)}>All exams</Link>{cats?.map((c) => <Link key={c.id} href={href({ cat: c.id })} className={pill(searchParams.cat === c.id)}>{c.name}</Link>)}</div>}
      {board === 'subject' && <div className="mb-3 flex flex-wrap gap-2">{subjects.map((s) => <Link key={s} href={href({ subject: s })} className={pill(subject === s)}>{s}</Link>)}</div>}
      {board === 'subject' && <p className="mb-2 text-xs text-mute">Subject ranking ke liye us subject ke kam se kam 10 verified answers chahiye.</p>}
      {mine && <div className="card mb-4 flex items-center justify-between border-volt/50"><span>Tumhari rank</span><b className="h-display text-3xl text-volt">#{mine.rank}</b></div>}
      {rows.length ? <div className="card divide-y divide-line !p-2">{rows.map((r) => (
        <div key={r.user_id} className={cx('flex items-center gap-3 rounded-xl px-3 py-2.5', r.user_id === user!.id && 'bg-volt/10')}>
          <span className="w-9 text-center font-display text-lg font-bold">{['🥇', '🥈', '🥉'][r.rank - 1] ?? `#${r.rank}`}</span>
          <span className="flex-1 truncate font-medium">{r.name}{r.user_id === user!.id && ' (You)'}</span>
          {board === 'xp' ? <b>{r.xp} XP</b> : board === 'subject' ? <><span className="text-xs text-mute">{r.answered} Q</span><b>{r.accuracy}%</b></> : <><span className="hidden text-xs text-mute sm:inline">Acc {r.avg_accuracy}% · {r.tests_taken} tests</span><b>{r.best_pct}%</b></>}
        </div>))}</div> : <Empty>Abhi is board par koi nahi. Exam mode me test do aur pehle rank-holder bano!</Empty>}
    </div>
  );
}
