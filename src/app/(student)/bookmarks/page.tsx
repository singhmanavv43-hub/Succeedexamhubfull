import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { updateBookmark, createCollection, deleteCollection, toggleBookmark, startAttempt } from '../actions';
import MathText from '@/components/MathText';
import { Empty } from '@/components/ui';
import { cx, publicUrl } from '@/lib/util';

const TAGS = ['incorrect', 'difficult', 'revise'];
export default async function Bookmarks({ searchParams }: { searchParams: { col?: string; subject?: string; tag?: string; status?: string } }) {
  const sb = supabaseServer();
  const [{ data: bms }, { data: cols }] = await Promise.all([
    sb.from('bookmarks').select('*, questions(id, body, subject, topic, image_paths, test_id)').order('created_at', { ascending: false }),
    sb.from('bookmark_collections').select('*').order('created_at'),
  ]);
  const all = (bms ?? []).filter((b) => b.questions);
  // latest result per bookmarked question → correct / incorrect / unanswered filter
  const { data: hist } = all.length ? await sb.from('attempt_answers').select('question_id, selected, is_correct, attempts!inner(submitted_at,status)').in('question_id', all.map((b) => b.questions.id)).eq('attempts.status', 'submitted') : { data: [] };
  const latest = new Map<string, { at: string; st: string }>();
  (hist ?? []).forEach((h: any) => { const at = h.attempts?.submitted_at ?? ''; const st = h.selected == null ? 'unanswered' : h.is_correct ? 'correct' : 'incorrect'; const c = latest.get(h.question_id); if (!c || at > c.at) latest.set(h.question_id, { at, st }); });
  const statusOf = (id: string) => latest.get(id)?.st ?? 'unanswered';
  const subjects = [...new Set(all.map((b) => b.questions.subject))];
  const list = all.filter((b) => (!searchParams.col || b.collection_id === searchParams.col) && (!searchParams.subject || b.questions.subject === searchParams.subject) && (!searchParams.tag || b.tags.includes(searchParams.tag)) && (!searchParams.status || statusOf(b.questions.id) === searchParams.status));
  const q = (o: Record<string, string | undefined>) => { const p = new URLSearchParams(Object.entries({ ...searchParams, ...o }).filter(([, v]) => v) as [string, string][]); return `/bookmarks${p.size ? '?' + p : ''}`; };
  return (
    <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
      <aside className="space-y-5 text-sm">
        <div><h3 className="mb-2 text-xs font-semibold uppercase text-mute">Collections</h3><Link href={q({ col: undefined })} className="block rounded-lg px-2 py-1.5 hover:bg-raised">Sab ({all.length})</Link>
          {cols?.map((c) => <div key={c.id} className="flex items-center"><Link href={q({ col: c.id })} className={cx('flex-1 rounded-lg px-2 py-1.5 hover:bg-raised', searchParams.col === c.id && 'text-volt')}>{c.name}</Link><form action={deleteCollection}><input type="hidden" name="id" value={c.id} /><button className="px-2 text-mute hover:text-bad" aria-label="Collection hatao">×</button></form></div>)}
          <form action={createCollection} className="mt-2 flex gap-1"><input name="name" placeholder="Nayi collection" className="input !py-1.5" maxLength={60} /><button className="btn-ghost !px-3">+</button></form></div>
        <div><h3 className="mb-2 text-xs font-semibold uppercase text-mute">Subject</h3>{subjects.map((s) => <Link key={s} href={q({ subject: searchParams.subject === s ? undefined : s })} className={cx('block rounded-lg px-2 py-1.5 hover:bg-raised', searchParams.subject === s && 'text-volt')}>{s}</Link>)}</div>
        <div><h3 className="mb-2 text-xs font-semibold uppercase text-mute">Tag</h3>{TAGS.map((t) => <Link key={t} href={q({ tag: searchParams.tag === t ? undefined : t })} className={cx('block rounded-lg px-2 py-1.5 capitalize hover:bg-raised', searchParams.tag === t && 'text-volt')}>{t}</Link>)}</div>
        <div><h3 className="mb-2 text-xs font-semibold uppercase text-mute">Last result</h3>{['correct', 'incorrect', 'unanswered'].map((t) => <Link key={t} href={q({ status: searchParams.status === t ? undefined : t })} className={cx('block rounded-lg px-2 py-1.5 capitalize hover:bg-raised', searchParams.status === t && 'text-volt')}>{t}</Link>)}</div>
      </aside>
      <div><h1 className="h-display mb-4 text-3xl">Smart Bookmarks</h1>
        {list.length ? <div className="space-y-4">{list.map((b) => (
          <article key={b.id} className="card"><div className="mb-2 flex flex-wrap gap-2"><span className="chip">{b.questions.subject}</span><span className="chip">{b.questions.topic}</span>{b.tags.map((t: string) => <span key={t} className="chip !border-warn/60 capitalize">{t}</span>)}</div>
            <MathText text={b.questions.body} />{b.questions.image_paths.map((p: string) => <img key={p} src={publicUrl('question-images', p)} alt="Diagram" className="mt-2 max-h-56 rounded-lg bg-white" />)}
            <form action={updateBookmark} className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]"><input type="hidden" name="id" value={b.id} />
              <textarea name="note" defaultValue={b.note ?? ''} placeholder="Apna personal note likho…" rows={2} className="input" maxLength={1000} />
              <div className="flex flex-col gap-2 text-xs"><select name="collection" defaultValue={b.collection_id ?? ''} className="input !py-1.5"><option value="">— Collection —</option>{cols?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                <div className="flex gap-2">{TAGS.map((t) => <label key={t} className="flex items-center gap-1 capitalize"><input type="checkbox" name="tags" value={t} defaultChecked={b.tags.includes(t)} />{t}</label>)}</div><button className="btn-ghost !py-1.5">Save</button></div></form>
            <div className="mt-2 flex gap-3 text-xs"><form action={startAttempt}><input type="hidden" name="test" value={b.questions.test_id} /><input type="hidden" name="mode" value="practice" /><button className="text-volt">Is test ko practice me dubara do →</button></form>
              <form action={toggleBookmark}><input type="hidden" name="question" value={b.questions.id} /><button className="text-mute hover:text-bad">Bookmark hatao</button></form></div></article>))}</div>
          : <Empty>Koi bookmark nahi. Result page par kisi bhi question ko bookmark karo — galat jawab apne-aap "incorrect" tag paate hain.</Empty>}</div>
    </div>
  );
}
