'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FileUp } from 'lucide-react';
export default function UploadForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  async function go(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr('');
    const r = await fetch('/api/admin/extract', { method: 'POST', body: new FormData(e.currentTarget) });
    const j = await r.json().catch(() => ({ error: 'Server se galat jawab aaya' }));
    if (!r.ok) { setErr(j.error); setBusy(false); return; }
    router.push(`/admin/tests/${j.testId}?ok=${encodeURIComponent(`${j.count} questions extract hue${j.ocr ? ' (OCR use hua — text ko dhyaan se check karo)' : ''}. Ab verify karo.`)}`);
  }
  return (
    <form onSubmit={go} className="card">
      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-line p-10 text-center transition hover:border-volt"><FileUp className="size-9 text-volt" /><b>PDF chuno</b><span className="text-xs text-mute">Max 30MB</span>
        <input type="file" name="file" accept="application/pdf" required className="text-xs" /></label>
      {err && <p role="alert" className="mt-3 rounded-lg bg-bad/10 p-3 text-sm text-bad">{err}</p>}
      <button className="btn-primary mt-4 w-full" disabled={busy}>{busy ? 'Extract ho raha hai… (scanned PDF me kuch minute lag sakte hain)' : 'Upload & Extract'}</button>
    </form>
  );
}
