import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { startAttempt } from '../actions';
import { Empty } from '@/components/ui';
import { cx } from '@/lib/util';

export default async function Tests({ searchParams }: { searchParams: { cat?: string; error?: string } }) {
  const sb = supabaseServer();
  const [{ data: cats }, { data: tests }] = await Promise.all([sb.from('exam_categories').select('*').eq('active', true).order('name'),
    sb.from('tests').select('*, questions(count)').eq('status', 'published').order('published_at', { ascending: false })]);
  const list = (tests ?? []).filter((t) => !searchParams.cat || t.category_id === searchParams.cat);
  return (
    <div>
      <h1 className="h-display text-3xl">Tests</h1>
      <p className="mb-4 text-sm text-mute"><b>Exam mode</b> = real CBT, timer, result verified aur ranking me gina jayega. <b>Practice mode</b> = instant feedback + memes, ranking me nahi.</p>
      {searchParams.error && <p className="mb-3 rounded-lg bg-bad/10 p-3 text-sm text-bad">{searchParams.error}</p>}
      <div className="mb-5 flex flex-wrap gap-2">
        <Link href="/tests" className={cx('chip', !searchParams.cat && '!border-volt !text-volt')}>All</Link>
        {cats?.map((c) => <Link key={c.id} href={`/tests?cat=${c.id}`} className={cx('chip', searchParams.cat === c.id && '!border-volt !text-volt')}>{c.name}</Link>)}
      </div>
      {list.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((t) => (
        <div key={t.id} className="card transition hover:-translate-y-1 hover:border-volt/60">
          <span className="chip">{cats?.find((c) => c.id === t.category_id)?.name ?? 'Custom'}</span>
          <h3 className="h-display mt-3 text-lg">{t.title}</h3>
          <p className="mt-1 text-xs text-mute">{t.questions?.[0]?.count ?? 0} questions · {t.duration_min} min · +{t.pos_marks} / −{t.neg_marks}</p>
          <form action={startAttempt} className="mt-4 flex gap-2"><input type="hidden" name="test" value={t.id} />
            <button name="mode" value="exam" className="btn-primary flex-1">Exam mode</button><button name="mode" value="practice" className="btn-ghost flex-1">Practice</button></form>
        </div>))}</div> : <Empty>Is category me abhi koi published test nahi hai.</Empty>}
    </div>
  );
}
