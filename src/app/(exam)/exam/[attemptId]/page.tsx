import { notFound, redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import { publicUrl } from '@/lib/util';
import ExamClient from '@/components/ExamClient';
import type { AnswerState, PublicQuestion } from '@/lib/types';

export const dynamic = 'force-dynamic';
export default async function ExamPage({ params }: { params: { attemptId: string } }) {
  const sb = supabaseServer();
  const { data: at } = await sb.from('attempts').select('*, tests(title, pos_marks, neg_marks)').eq('id', params.attemptId).maybeSingle();
  if (!at) notFound();
  if (at.status === 'submitted') redirect(`/results/${at.id}`);
  const [{ data: qs }, { data: ans }, { data: memes }] = await Promise.all([
    sb.from('questions').select('id,test_id,position,body,options,image_paths,subject,topic,difficulty,verified').eq('test_id', at.test_id).order('position'),
    sb.from('attempt_answers').select('question_id,selected,marked_review,visited,time_spent_s').eq('attempt_id', at.id),
    sb.from('memes').select('kind, storage_path').eq('active', true),
  ]);
  return (
    <ExamClient
      attempt={{ id: at.id, mode: at.mode, deadline: at.deadline, title: at.tests.title, pos: at.tests.pos_marks, neg: at.tests.neg_marks }}
      serverNow={Date.now()}
      questions={((qs ?? []) as PublicQuestion[]).map((q) => ({ ...q, image_paths: (q.image_paths ?? []).map((p) => publicUrl('question-images', p)) }))}
      initial={(ans ?? []) as AnswerState[]}
      memes={(memes ?? []).map((m) => ({ kind: m.kind as 'right' | 'wrong', url: publicUrl('memes', m.storage_path) }))}
    />
  );
}
