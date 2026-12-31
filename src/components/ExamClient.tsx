'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, LogOut, Send, Wifi, WifiOff, XCircle } from 'lucide-react';
import { supabaseBrowser } from '@/lib/supabase/client';
import MathText from './MathText';
import { fmtTime, cx } from '@/lib/util';
import type { AnswerState, PublicQuestion } from '@/lib/types';

type Q = PublicQuestion;
type Props = { attempt: { id: string; mode: 'exam' | 'practice'; deadline: string; title: string; pos: number; neg: number }; serverNow: number; questions: Q[]; initial: AnswerState[]; memes: { kind: 'right' | 'wrong'; url: string }[] };
const RIGHT = [['🔥', 'Boss move! Sahi jawab!'], ['😎', 'Easy peasy, topper vibes'], ['🧠', 'Big brain energy'], ['🚀', 'Rocket ho tum!']];
const WRONG = [['🫠', 'Koi baat nahi — ek aur try!'], ['💪', 'Galti = seekhna. Explanation padho.'], ['🌱', 'Har topper yahin se guzra hai'], ['🙈', 'Oops! Agla pakka sahi hoga']];

export default function ExamClient({ attempt, serverNow, questions, initial, memes }: Props) {
  const router = useRouter(), sb = useMemo(() => supabaseBrowser(), []);
  const lsKey = `exam-${attempt.id}`;
  const offset = useRef(serverNow - Date.now());                     // server clock correction
  const [ans, setAns] = useState<Record<string, AnswerState>>(() => {
    const m: Record<string, AnswerState> = {};
    questions.forEach((q) => (m[q.id] = initial.find((a) => a.question_id === q.id) ?? { question_id: q.id, selected: null, marked_review: false, visited: false, time_spent_s: 0 }));
    try { const l = JSON.parse(localStorage.getItem(lsKey) ?? '{}'); Object.keys(l).forEach((k) => { if (m[k] && l[k].ts) m[k] = { ...m[k], ...l[k].a }; }); } catch {}
    return m;
  });
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(() => Math.max(0, Math.round((+new Date(attempt.deadline) - serverNow) / 1000)));
  const [online, setOnline] = useState(true);
  const [confirm, setConfirm] = useState<null | 'submit' | 'exit'>(null);
  const [busy, setBusy] = useState(false);
  const [fb, setFb] = useState<Record<string, { correct: number; explanation: string | null }>>({});
  const [meme, setMeme] = useState<null | { img?: string; e?: string; t?: string; ok: boolean }>(null);
  const dirty = useRef(new Set<string>()), ansRef = useRef(ans), qStart = useRef(Date.now()), submitting = useRef(false);
  ansRef.current = ans;
  const practice = attempt.mode === 'practice', q = questions[idx];

  const persistLocal = useCallback(() => { try { const o: Record<string, unknown> = {}; dirty.current.forEach((k) => (o[k] = { a: ansRef.current[k], ts: Date.now() })); localStorage.setItem(lsKey, JSON.stringify(o)); } catch {} }, [lsKey]);
  const flush = useCallback(async () => {
    for (const id of [...dirty.current]) {
      const a = ansRef.current[id];
      const { error } = await sb.rpc('save_answer', { p_attempt: attempt.id, p_question: id, p_selected: a.selected, p_marked: a.marked_review, p_visited: a.visited, p_time: a.time_spent_s });
      if (error) { if (/closed|over/i.test(error.message)) { dirty.current.delete(id); continue; } setOnline(false); return; }
      dirty.current.delete(id);
    }
    setOnline(true); persistLocal();
  }, [sb, attempt.id, persistLocal]);

  const touch = useCallback((id: string, patch: Partial<AnswerState>) => {
    setAns((s) => { const n = { ...s, [id]: { ...s[id], ...patch } }; ansRef.current = n; return n; });
    dirty.current.add(id); persistLocal();
  }, [persistLocal]);

  const commitTime = useCallback(() => { const id = questions[idxRef.current].id; const sec = Math.round((Date.now() - qStart.current) / 1000); qStart.current = Date.now(); if (sec > 0) touch(id, { time_spent_s: ansRef.current[id].time_spent_s + sec }); }, [questions, touch]);
  const idxRef = useRef(0); idxRef.current = idx;
  const go = (i: number) => { if (i < 0 || i >= questions.length) return; commitTime(); setIdx(i); };
  useEffect(() => { if (!ans[q.id].visited) touch(q.id, { visited: true }); }, [idx]); // eslint-disable-line

  // autosave loop + reconnection
  useEffect(() => { const t = setInterval(() => { if (dirty.current.size) flush(); }, 1500); const on = () => flush(); addEventListener('online', on); return () => { clearInterval(t); removeEventListener('online', on); }; }, [flush]);
  useEffect(() => { const h = (e: BeforeUnloadEvent) => { if (dirty.current.size) { persistLocal(); e.preventDefault(); } }; addEventListener('beforeunload', h); return () => removeEventListener('beforeunload', h); }, [persistLocal]);
  // on first load push any locally-recovered answers to server
  useEffect(() => { questions.forEach((x) => { const a = ans[x.id], s = initial.find((i) => i.question_id === x.id); if (!s || s.selected !== a.selected || s.marked_review !== a.marked_review) dirty.current.add(x.id); }); flush(); }, []); // eslint-disable-line

  const submit = useCallback(async () => {
    if (submitting.current) return; submitting.current = true; setBusy(true); commitTime();
    for (let i = 0; i < 4 && dirty.current.size; i++) await flush();
    const { error } = await sb.rpc('submit_attempt', { p_attempt: attempt.id });
    if (error) { submitting.current = false; setBusy(false); setOnline(false); alert('Submit nahi ho paya: ' + error.message + '. Internet check karke dobara try karo — tumhare answers safe hain.'); return; }
    try { localStorage.removeItem(lsKey); } catch {}
    router.replace(`/results/${attempt.id}`);
  }, [sb, attempt.id, flush, commitTime, router, lsKey]);

  useEffect(() => { const t = setInterval(() => { const l = Math.max(0, Math.round((+new Date(attempt.deadline) - (Date.now() + offset.current)) / 1000)); setLeft(l); if (l === 0) submit(); }, 500); return () => clearInterval(t); }, [attempt.deadline, submit]);

  const pick = async (k: number) => {
    if (practice && fb[q.id]) return;
    touch(q.id, { selected: k });
    if (!practice) return;
    await flush();
    const { data } = await sb.rpc('check_answer', { p_attempt: attempt.id, p_question: q.id });
    const r = Array.isArray(data) ? data[0] : data; if (!r) return;
    setFb((f) => ({ ...f, [q.id]: { correct: r.correct_index, explanation: r.explanation } }));
    const ok = k === r.correct_index, pool = memes.filter((m) => m.kind === (ok ? 'right' : 'wrong')), fall = (ok ? RIGHT : WRONG)[Math.floor(Math.random() * 4)];
    setMeme(pool.length && Math.random() < 0.7 ? { img: pool[Math.floor(Math.random() * pool.length)].url, ok } : { e: fall[0], t: fall[1], ok });
    setTimeout(() => setMeme(null), 3500);
  };

  const status = (x: Q) => { const a = ans[x.id]; return a.selected != null && a.marked_review ? 'ansrev' : a.marked_review ? 'rev' : a.selected != null ? 'ans' : a.visited ? 'nans' : 'none'; };
  const counts = questions.reduce((c, x) => { const s = status(x); c[s] = (c[s] ?? 0) + 1; return c; }, {} as Record<string, number>);
  const attempted = questions.filter((x) => ans[x.id].selected != null).length;
  const cur = ans[q.id], f = fb[q.id];

  return (
    <div className="flex h-screen flex-col bg-bg">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-2.5">
        <b className="h-display truncate">{attempt.title}</b><span className="chip">{practice ? 'Practice' : 'Exam'}</span>
        <span className="flex-1" />
        <span title={online ? 'Auto-saved' : 'Offline — answers local me safe, wapas online aane par sync honge'} className={cx('flex items-center gap-1 text-xs', online ? 'text-ok' : 'text-warn')}>{online ? <Wifi className="size-4" /> : <WifiOff className="size-4" />}<span className="hidden sm:inline">{online ? 'Saved' : 'Offline'}</span></span>
        <span className={cx('rounded-xl border border-line bg-raised px-3 py-1.5 font-mono text-xl font-extrabold tabular-nums', left < 300 && 'animate-pulse border-bad text-bad')} aria-live="off">{fmtTime(left)}</span>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[250px_1fr_260px]">
        {/* LEFT — palette */}
        <aside className="order-2 overflow-auto border-line bg-surface p-3 lg:order-1 lg:border-r">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-mute">Question Palette</h2>
          <div className="grid grid-cols-5 gap-2">{questions.map((x, i) => { const s = status(x); return (
            <button key={x.id} onClick={() => go(i)} aria-label={`Question ${i + 1}`} className={cx('relative aspect-square rounded-lg border text-sm font-bold transition', i === idx && 'ring-2 ring-volt ring-offset-2 ring-offset-surface',
              s === 'ans' && 'border-ok bg-ok text-white', s === 'nans' && 'border-bad bg-bad text-white', (s === 'rev' || s === 'ansrev') && 'rounded-full border-review bg-review text-white', s === 'none' && 'border-line bg-raised text-mute')}>
              {i + 1}{s === 'ansrev' && <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-surface bg-ok" />}</button>); })}</div>
          <ul className="mt-4 space-y-1.5 text-xs text-mute">
            <li><i className="mr-2 inline-block size-3 rounded bg-ok" />Answered ({counts.ans ?? 0})</li><li><i className="mr-2 inline-block size-3 rounded bg-bad" />Not answered ({counts.nans ?? 0})</li>
            <li><i className="mr-2 inline-block size-3 rounded-full bg-review" />Marked for review ({counts.rev ?? 0})</li><li><i className="relative mr-2 inline-block size-3 rounded-full bg-review"><b className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-ok" /></i>Answered & marked ({counts.ansrev ?? 0})</li>
            <li><i className="mr-2 inline-block size-3 rounded border border-line bg-raised" />Not visited ({counts.none ?? 0})</li></ul>
        </aside>

        {/* CENTER — question */}
        <main className="order-1 min-h-0 overflow-auto p-4 sm:p-7 lg:order-2">
          <div className="mx-auto max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-2"><h2 className="h-display text-xl">Q{idx + 1}</h2><span className="chip">{q.subject}</span><span className="chip">{q.topic}</span><span className="ml-auto text-xs text-mute">+{attempt.pos} / −{attempt.neg}</span></div>
            <div className="text-[17px] leading-relaxed"><MathText text={q.body} /></div>
            {q.image_paths.map((u) => <img key={u} src={u} alt="Question diagram" className="mt-4 max-h-96 rounded-xl border border-line bg-white" />)}
            <div className="mt-5 space-y-3" role="radiogroup" aria-label="Options">
              {q.options.map((o, k) => {
                const sel = cur.selected === k, right = f && k === f.correct, wrong = f && sel && k !== f.correct;
                return (<button key={k} role="radio" aria-checked={sel} onClick={() => pick(k)} className={cx('flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition', sel ? 'border-volt bg-volt/10' : 'border-line bg-surface hover:border-volt/60', right && '!border-ok !bg-ok/15', wrong && '!border-bad !bg-bad/15')}>
                  <span className={cx('grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold', sel ? 'bg-volt text-white dark:text-black' : 'bg-raised')}>{'ABCD'[k]}</span><span className="pt-0.5"><MathText text={o} /></span>
                  {right && <CheckCircle2 className="ml-auto size-5 text-ok" />}{wrong && <XCircle className="ml-auto size-5 text-bad" />}</button>);
              })}
            </div>
            {f?.explanation && <div className="mt-4 rounded-2xl bg-raised p-4 text-sm"><b>Explanation:</b> <MathText text={f.explanation} /></div>}
            <div className="mt-6 flex flex-wrap gap-2">
              <button className="btn-ghost" onClick={() => go(idx - 1)} disabled={idx === 0}><ArrowLeft className="size-4" />Previous</button>
              <button className="btn-ghost" onClick={() => touch(q.id, { selected: null })} disabled={cur.selected == null || (practice && !!f)}>Clear Response</button>
              <button className={cx('btn-ghost', cur.marked_review && '!border-review !text-review')} onClick={() => touch(q.id, { marked_review: !cur.marked_review })}><Bookmark className="size-4" />{cur.marked_review ? 'Marked' : 'Mark for Review'}</button>
              <button className="btn-primary ml-auto" onClick={() => go(idx + 1)} disabled={idx === questions.length - 1}>Save & Next<ArrowRight className="size-4" /></button>
            </div>
          </div>
        </main>

        {/* RIGHT — control panel */}
        <aside className="order-3 space-y-4 overflow-auto border-line bg-surface p-4 lg:border-l">
          <div><div className="mb-1 flex justify-between text-xs text-mute"><span>Progress</span><b className="text-ink">{attempted}/{questions.length}</b></div>
            <div className="h-2 overflow-hidden rounded-full bg-raised"><div className="h-full rounded-full bg-volt transition-all" style={{ width: `${(attempted / questions.length) * 100}%` }} /></div></div>
          <div className="grid grid-cols-2 gap-2 text-center"><div className="rounded-xl bg-raised p-3"><div className="h-display text-2xl text-ok">{attempted}</div><div className="text-[11px] text-mute">Attempted</div></div><div className="rounded-xl bg-raised p-3"><div className="h-display text-2xl">{questions.length - attempted}</div><div className="text-[11px] text-mute">Remaining</div></div></div>
          <button className="btn-primary w-full" onClick={() => { commitTime(); setConfirm('submit'); }}><Send className="size-4" />Review & Submit</button>
          <button className="btn-ghost w-full" onClick={() => setConfirm('exit')}><LogOut className="size-4" />Exit exam</button>
          <p className="text-[11px] leading-relaxed text-mute">Answers automatically save hote hain. Refresh ya internet jaane par bhi wapas aane par wahin se resume hoga (jab tak timer chal raha hai).</p>
        </aside>
      </div>

      {meme && <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 animate-pop rounded-2xl border border-line bg-surface p-4 text-center shadow-2xl" role="status">{meme.img ? <img src={meme.img} alt="" className="max-h-52 rounded-xl" /> : <><div className="text-5xl">{meme.e}</div><div className="mt-1 text-sm font-semibold">{meme.t}</div></>}</div>}
      {confirm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <div className="card w-full max-w-md">
            {confirm === 'submit' ? (<><h3 className="h-display text-xl">Exam submit karna hai?</h3>
              <div className="my-4 grid grid-cols-3 gap-2 text-center text-sm"><div className="rounded-xl bg-ok/15 p-3"><b className="text-xl">{counts.ans ?? 0}</b><div className="text-xs">Answered</div></div><div className="rounded-xl bg-review/15 p-3"><b className="text-xl">{(counts.rev ?? 0) + (counts.ansrev ?? 0)}</b><div className="text-xs">Marked</div></div><div className="rounded-xl bg-raised p-3"><b className="text-xl">{questions.length - attempted}</b><div className="text-xs">Unanswered</div></div></div>
              <div className="flex gap-2"><button className="btn-ghost flex-1" onClick={() => setConfirm(null)}>Wapas</button><button className="btn-primary flex-1" disabled={busy} onClick={submit}>{busy ? 'Submit ho raha hai…' : 'Haan, Submit'}</button></div></>)
              : (<><h3 className="h-display text-xl">Exam se bahar jaana hai?</h3><p className="my-3 text-sm text-mute">Timer band nahi hoga. Tum deadline se pehle wapas aakar resume kar sakte ho; deadline par exam auto-submit hota hai.</p>
              <div className="flex gap-2"><button className="btn-ghost flex-1" onClick={() => setConfirm(null)}>Ruko</button><button className="btn-danger flex-1" onClick={async () => { commitTime(); await flush(); router.push('/dashboard'); }}>Exit</button></div></>)}
          </div>
        </div>
      )}
    </div>
  );
}
