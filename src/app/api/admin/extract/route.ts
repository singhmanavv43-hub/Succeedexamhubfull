import { NextResponse, type NextRequest } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

export const maxDuration = 120;
type Ext = { number: number; body: string; options: string[]; answer: number | null; page: number; image_b64: string[]; ocr: boolean };

export async function POST(req: NextRequest) {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Login required' }, { status: 401 });
  const { data: me } = await sb.from('profiles').select('role').eq('id', user.id).single();
  if (me?.role !== 'admin') return NextResponse.json({ error: 'Admins only' }, { status: 403 });

  const form = await req.formData(), file = form.get('file') as File | null;
  if (!file || file.type !== 'application/pdf') return NextResponse.json({ error: 'PDF file chahiye' }, { status: 400 });
  if (file.size > 30 * 1024 * 1024) return NextResponse.json({ error: 'PDF 30MB se chhoti honi chahiye' }, { status: 413 });
  if (!process.env.PDF_SERVICE_URL || !process.env.PDF_SERVICE_TOKEN) return NextResponse.json({ error: 'PDF_SERVICE_URL / PDF_SERVICE_TOKEN configure nahi hai' }, { status: 503 });

  const upstream = new FormData(); upstream.append('file', file, 'paper.pdf');
  let ex: { questions: Ext[] };
  try {
    const r = await fetch(`${process.env.PDF_SERVICE_URL}/extract`, { method: 'POST', body: upstream, headers: { Authorization: `Bearer ${process.env.PDF_SERVICE_TOKEN}` } });
    if (!r.ok) return NextResponse.json({ error: `PDF service error (${r.status})` }, { status: 502 });
    ex = await r.json();
  } catch { return NextResponse.json({ error: 'PDF service tak pahunch nahi paye. Python service chal rahi hai?' }, { status: 502 }); }
  if (!ex.questions.length) return NextResponse.json({ error: 'Koi MCQ detect nahi hua. Format: "1. Question" phir "A. option"…' }, { status: 422 });

  const { data: cat } = await sb.from('exam_categories').select('id').eq('slug', 'custom').maybeSingle();
  const { data: test, error } = await sb.from('tests').insert({ title: (file.name.replace(/\.pdf$/i, '') || 'Untitled paper').slice(0, 200), duration_min: Math.max(10, ex.questions.length), category_id: cat?.id ?? null, created_by: user.id }).select('id').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await sb.storage.from('pdfs').upload(`${test.id}/source.pdf`, file, { contentType: 'application/pdf' });
  await sb.from('tests').update({ source_pdf_path: `${test.id}/source.pdf` }).eq('id', test.id);

  let n = 0;
  for (const q of ex.questions) {
    n++;
    const { data: row, error: e } = await sb.from('questions').insert({ test_id: test.id, position: n, body: q.body || `Question ${n}`, options: q.options.map((o) => o || '—'), verified: false }).select('id').single();
    if (e || !row) continue;
    const paths: string[] = [];
    for (let i = 0; i < q.image_b64.length; i++) {
      const path = `${test.id}/${row.id}-${i}.png`;
      const up = await sb.storage.from('question-images').upload(path, Buffer.from(q.image_b64[i], 'base64'), { contentType: 'image/png' });
      if (!up.error) paths.push(path);
    }
    if (paths.length) await sb.from('questions').update({ image_paths: paths }).eq('id', row.id);
    await sb.from('question_keys').insert({ question_id: row.id, correct_index: q.answer ?? 0 });   // unverified placeholder if no key in PDF
  }
  return NextResponse.json({ testId: test.id, count: n, ocr: ex.questions.some((q) => q.ocr) });
}
