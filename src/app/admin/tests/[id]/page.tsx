import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { updateTest, setPublish, deleteTest, saveQuestion, addQuestion, deleteQuestion, verifyAll } from '../../actions';
import MathText from '@/components/MathText';
import { publicUrl } from '@/lib/util';

export default async function TestEditor({ params, searchParams }: { params: { id: string }; searchParams: { error?: string; ok?: string } }) {
  const { sb } = await requireAdmin();
  const { data: t } = await sb.from('tests').select('*').eq('id', params.id).maybeSingle();
  if (!t) notFound();
  const [{ data: qs }, { data: keys }, { data: cats }] = await Promise.all([sb.from('questions').select('*').eq('test_id', t.id).order('position'), sb.from('question_keys').select('*'), sb.from('exam_categories').select('id,name').order('name')]);
  const key = new Map((keys ?? []).map((k) => [k.question_id, k])), verified = (qs ?? []).filter((q) => q.verified).length;
  return (
    <div className="space-y-5">
      <Link href="/admin/tests" className="text-sm text-mute hover:text-ink">← Tests</Link>
      {searchParams.error && <p role="alert" className="rounded-xl bg-bad/10 p-3 text-sm text-bad">{searchParams.error}</p>}
      {searchParams.ok && <p role="status" className="rounded-xl bg-ok/10 p-3 text-sm text-ok">{searchParams.ok}</p>}
      <form action={updateTest} className="card"><input type="hidden" name="id" value={t.id} />
        <div className="flex flex-wrap items-center gap-2"><h1 className="h-display text-2xl">Test settings</h1><span className={`chip ${t.status === 'published' ? '!border-ok !text-ok' : '!border-warn !text-warn'}`}>{t.status}</span><span className="chip">{verified}/{qs?.length ?? 0} verified</span></div>
        <div className="grid gap-3 sm:grid-cols-4"><div className="sm:col-span-2"><label className="label">Title</label><input name="title" defaultValue={t.title} className="input" required /></div>
          <div><label className="label">Exam category</label><select name="category" defaultValue={t.category_id ?? ''} className="input">{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label className="label">Duration (min)</label><input name="duration" type="number" min={1} max={600} defaultValue={t.duration_min} className="input" /></div>
          <div><label className="label">Sahi (+)</label><input name="pos" type="number" step="0.01" defaultValue={t.pos_marks} className="input" /></div><div><label className="label">Galat (−)</label><input name="neg" type="number" step="0.01" min={0} defaultValue={t.neg_marks} className="input" /></div></div>
        <button className="btn-ghost mt-4">Settings save</button></form>
      <div className="flex flex-wrap gap-2">
        <form action={verifyAll}><input type="hidden" name="test" value={t.id} /><button className="btn-ghost">✓ Sab ko verified mark karo</button></form>
        <form action={setPublish}><input type="hidden" name="id" value={t.id} /><input type="hidden" name="publish" value={t.status === 'published' ? '0' : '1'} /><button className={t.status === 'published' ? 'btn-ghost' : 'btn-primary'}>{t.status === 'published' ? 'Unpublish' : '🚀 Publish'}</button></form>
        <form action={deleteTest} className="ml-auto"><input type="hidden" name="id" value={t.id} /><button className="btn-danger">Test delete</button></form></div>
      {qs?.map((q) => { const k = key.get(q.id); return (
        <form key={q.id} action={saveQuestion} className={`card ${q.verified ? '' : '!border-warn/60'}`}>
          <input type="hidden" name="id" value={q.id} /><input type="hidden" name="test" value={t.id} /><input type="hidden" name="pos" value={q.position} />
          <div className="mb-2 flex items-center gap-2"><b className="h-display text-lg">Q{q.position}</b><span className={`chip ${q.verified ? '!border-ok !text-ok' : '!border-warn !text-warn'}`}>{q.verified ? 'Verified' : 'Unverified'}</span></div>
          <label className="label">Question (LaTeX: $x^2$)</label><textarea name="body" defaultValue={q.body} rows={3} className="input" required />
          <div className="mt-1 rounded-lg bg-raised p-2 text-sm"><span className="text-xs text-mute">Preview: </span><MathText text={q.body} /></div>
          {q.image_paths.map((p: string) => <label key={p} className="mt-2 flex items-start gap-3 text-xs text-mute"><input type="checkbox" name="keep" value={p} defaultChecked className="mt-1" /><img src={publicUrl('question-images', p)} alt="PDF se nikla diagram" className="max-h-48 rounded-lg border border-line bg-white" /><span>Ye original image/diagram rakhna hai (untick = hatao)</span></label>)}
          <label className="label">Nayi image jodo (optional)</label><input type="file" name="image" accept="image/png,image/jpeg,image/webp" className="text-xs" />
          <div className="mt-3 grid gap-2 sm:grid-cols-2">{[0, 1, 2, 3].map((i) => <div key={i} className="flex items-center gap-2"><b className="w-5">{'ABCD'[i]}</b><input name={`o${i}`} defaultValue={q.options[i]} className="input" required /></div>)}</div>
          <div className="grid gap-3 sm:grid-cols-5"><div><label className="label">Sahi answer</label><select name="correct" defaultValue={k?.correct_index ?? 0} className="input">{['A', 'B', 'C', 'D'].map((l, i) => <option key={l} value={i}>{l}</option>)}</select></div>
            <div><label className="label">Subject</label><input name="subject" defaultValue={q.subject} className="input" /></div><div><label className="label">Topic</label><input name="topic" defaultValue={q.topic} className="input" /></div>
            <div><label className="label">Difficulty</label><select name="difficulty" defaultValue={q.difficulty} className="input"><option>easy</option><option>medium</option><option>hard</option></select></div>
            <label className="mt-8 flex items-center gap-2 text-sm"><input type="checkbox" name="verified" defaultChecked={q.verified} />Verified ✓</label></div>
          <label className="label">Explanation (optional)</label><textarea name="explanation" defaultValue={k?.explanation ?? ''} rows={2} className="input" />
          <div className="mt-3 flex gap-2"><button className="btn-primary">Save question</button><button formAction={deleteQuestion} formNoValidate className="btn-ghost text-bad">Delete</button></div>
        </form>); })}
      <form action={addQuestion}><input type="hidden" name="test" value={t.id} /><button className="btn-ghost">+ Question jodo</button></form>
    </div>
  );
}
