'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/admin';
import { supabaseAdmin } from '@/lib/supabase/server';

const s = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const IMG = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const ext = (t: string) => t.split('/')[1].replace('jpeg', 'jpg');
const back = (id: string, msg?: string, ok?: string) => redirect(`/admin/tests/${id}${msg ? `?error=${encodeURIComponent(msg)}` : ok ? `?ok=${encodeURIComponent(ok)}` : ''}`);

export async function updateTest(f: FormData) {
  const { sb } = await requireAdmin(), id = s(f, 'id');
  const { error } = await sb.from('tests').update({ title: s(f, 'title').slice(0, 200), category_id: s(f, 'category') || null, duration_min: Math.max(1, Math.min(600, +s(f, 'duration') || 60)), pos_marks: +s(f, 'pos') || 4, neg_marks: Math.max(0, +s(f, 'neg') || 0) }).eq('id', id);
  back(id, error?.message, 'Test settings save ho gayi');
}
export async function setPublish(f: FormData) {
  const { sb } = await requireAdmin(), id = s(f, 'id'), pub = s(f, 'publish') === '1';
  const { error } = await sb.from('tests').update({ status: pub ? 'published' : 'draft' }).eq('id', id);   // DB trigger refuses unverified tests
  revalidatePath('/admin/tests');
  back(id, error?.message, pub ? 'Test publish ho gaya 🚀' : 'Test unpublish ho gaya');
}
export async function deleteTest(f: FormData) { const { sb } = await requireAdmin(); await sb.from('tests').delete().eq('id', s(f, 'id')); revalidatePath('/admin/tests'); redirect('/admin/tests'); }

export async function saveQuestion(f: FormData) {
  const { sb } = await requireAdmin(), id = s(f, 'id'), testId = s(f, 'test');
  const options = [0, 1, 2, 3].map((i) => s(f, `o${i}`));
  if (!s(f, 'body') || options.some((o) => !o)) return back(testId, 'Question aur chaaron options bharna zaroori hai');
  let paths = f.getAll('keep').map(String);
  const file = f.get('image') as File | null;
  if (file && file.size > 0) {
    if (!IMG.includes(file.type) || file.size > 5e6) return back(testId, 'Image PNG/JPG/WebP aur 5MB se chhoti honi chahiye');
    const path = `${testId}/${id}-${Date.now()}.${ext(file.type)}`;
    const { error } = await sb.storage.from('question-images').upload(path, file, { contentType: file.type });
    if (error) return back(testId, error.message); paths = [...paths, path];
  }
  const verified = f.get('verified') === 'on';
  const { error } = await sb.from('questions').update({ body: s(f, 'body'), options, subject: s(f, 'subject') || 'General', topic: s(f, 'topic') || 'General', difficulty: s(f, 'difficulty') || 'medium', image_paths: paths, verified }).eq('id', id);
  if (error) return back(testId, error.message);
  await sb.from('question_keys').upsert({ question_id: id, correct_index: Math.min(3, Math.max(0, +s(f, 'correct') || 0)), explanation: s(f, 'explanation') || null });
  back(testId, undefined, `Q${s(f, 'pos')} save ho gaya`);
}
export async function addQuestion(f: FormData) {
  const { sb } = await requireAdmin(), testId = s(f, 'test');
  const { data: last } = await sb.from('questions').select('position').eq('test_id', testId).order('position', { ascending: false }).limit(1);
  const { data, error } = await sb.from('questions').insert({ test_id: testId, position: (last?.[0]?.position ?? 0) + 1, body: 'Naya question…', options: ['A', 'B', 'C', 'D'], verified: false }).select('id').single();
  if (error) return back(testId, error.message);
  await sb.from('question_keys').insert({ question_id: data.id, correct_index: 0 });
  back(testId);
}
export async function deleteQuestion(f: FormData) { const { sb } = await requireAdmin(); await sb.from('questions').delete().eq('id', s(f, 'id')); back(s(f, 'test')); }
export async function verifyAll(f: FormData) { const { sb } = await requireAdmin(); await sb.from('questions').update({ verified: true }).eq('test_id', s(f, 'test')); back(s(f, 'test'), undefined, 'Sab questions verified mark ho gaye — pehle answers dhyaan se check kar lena!'); }

export async function uploadMeme(f: FormData) {
  const { sb } = await requireAdmin(), file = f.get('file') as File | null, kind = s(f, 'kind') === 'wrong' ? 'wrong' : 'right';
  if (!file || !file.size || !IMG.includes(file.type) || file.size > 3e6) redirect('/admin/memes?error=' + encodeURIComponent('PNG/JPG/WebP/GIF, max 3MB'));
  const path = `${kind}/${crypto.randomUUID()}.${ext(file.type)}`;
  const up = await sb.storage.from('memes').upload(path, file, { contentType: file.type });
  if (up.error) redirect('/admin/memes?error=' + encodeURIComponent(up.error.message));
  await sb.from('memes').insert({ kind, storage_path: path, caption: s(f, 'caption') || null });
  revalidatePath('/admin/memes'); redirect('/admin/memes');
}
export async function toggleMeme(f: FormData) { const { sb } = await requireAdmin(); await sb.from('memes').update({ active: s(f, 'active') === '1' }).eq('id', s(f, 'id')); revalidatePath('/admin/memes'); }
export async function deleteMeme(f: FormData) { const { sb } = await requireAdmin(); await sb.storage.from('memes').remove([s(f, 'path')]); await sb.from('memes').delete().eq('id', s(f, 'id')); revalidatePath('/admin/memes'); }

export async function saveCategory(f: FormData) {
  const { sb } = await requireAdmin(), name = s(f, 'name').slice(0, 60), id = s(f, 'id');
  if (!name) return;
  const row = { name, exam_date: s(f, 'date') || null, active: f.get('active') !== 'off' };
  if (id) await sb.from('exam_categories').update(row).eq('id', id);
  else await sb.from('exam_categories').insert({ ...row, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Math.random().toString(36).slice(2, 5) });
  revalidatePath('/admin/categories');
}
export async function setRole(f: FormData) {
  const { sb, user } = await requireAdmin(), id = s(f, 'id');
  if (id === user.id) redirect('/admin/students?error=' + encodeURIComponent('Apna khud ka role nahi badal sakte'));
  await sb.from('profiles').update({ role: s(f, 'role') === 'admin' ? 'admin' : 'student' }).eq('id', id); revalidatePath('/admin/students');
}
export async function listEmails() { await requireAdmin(); const { data } = await supabaseAdmin().auth.admin.listUsers({ perPage: 1000 }); return new Map((data?.users ?? []).map((u) => [u.id, u.email ?? ''])); }
