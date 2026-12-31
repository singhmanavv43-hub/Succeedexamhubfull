'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { supabaseServer } from '@/lib/supabase/server';

export async function startAttempt(fd: FormData) {
  const testId = String(fd.get('test')), mode = fd.get('mode') === 'practice' ? 'practice' : 'exam';
  const { data, error } = await supabaseServer().rpc('start_attempt', { p_test: testId, p_mode: mode });
  if (error) redirect(`/tests?error=${encodeURIComponent(error.message)}`);
  redirect(`/exam/${data}`);
}

/** Starts practice on the published test that contains most questions from the student's weakest topic. */
export async function startDailyPractice() {
  const sb = supabaseServer();
  const { data: stats } = await sb.rpc('my_topic_stats');
  const weakest = (stats ?? []).filter((s: { answered: number; accuracy: number | null }) => s.answered >= 3 && s.accuracy != null).sort((a: { accuracy: number }, b: { accuracy: number }) => a.accuracy - b.accuracy)[0];
  let testId: string | undefined;
  if (weakest) { const { data } = await sb.from('questions').select('test_id').eq('topic', weakest.topic).limit(1); testId = data?.[0]?.test_id; }
  if (!testId) { const { data } = await sb.from('tests').select('id').eq('status', 'published'); if (data?.length) testId = data[Math.floor(Math.random() * data.length)].id; }
  if (!testId) redirect('/tests?error=Abhi+koi+published+test+nahi+hai');
  const { data, error } = await sb.rpc('start_attempt', { p_test: testId, p_mode: 'practice' });
  if (error) redirect(`/tests?error=${encodeURIComponent(error.message)}`);
  redirect(`/exam/${data}`);
}

export async function toggleBookmark(fd: FormData) {
  const sb = supabaseServer(), qid = String(fd.get('question'));
  const { data: { user } } = await sb.auth.getUser();
  const { data: ex } = await sb.from('bookmarks').select('id').eq('question_id', qid).maybeSingle();
  if (ex) await sb.from('bookmarks').delete().eq('id', ex.id);
  else await sb.from('bookmarks').insert({ user_id: user!.id, question_id: qid, tags: String(fd.get('tags') ?? '').split(',').filter(Boolean) });
  revalidatePath('/bookmarks'); revalidatePath('/results/[attemptId]', 'page');
}
export async function updateBookmark(fd: FormData) {
  const sb = supabaseServer();
  const tags = fd.getAll('tags').map(String);
  await sb.from('bookmarks').update({ note: String(fd.get('note') ?? '').slice(0, 1000), tags, collection_id: String(fd.get('collection') ?? '') || null }).eq('id', String(fd.get('id')));
  revalidatePath('/bookmarks');
}
export async function createCollection(fd: FormData) {
  const sb = supabaseServer(), name = String(fd.get('name') ?? '').trim().slice(0, 60);
  const { data: { user } } = await sb.auth.getUser();
  if (name) await sb.from('bookmark_collections').insert({ user_id: user!.id, name });
  revalidatePath('/bookmarks');
}
export async function deleteCollection(fd: FormData) { await supabaseServer().from('bookmark_collections').delete().eq('id', String(fd.get('id'))); revalidatePath('/bookmarks'); }
export async function updateProfile(fd: FormData) {
  const sb = supabaseServer(), { data: { user } } = await sb.auth.getUser();
  await sb.from('profiles').update({ name: String(fd.get('name') ?? '').trim().slice(0, 60) || 'Student', target_exam: String(fd.get('target') ?? '') || null }).eq('id', user!.id);
  revalidatePath('/profile'); revalidatePath('/dashboard');
}
