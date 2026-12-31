import { supabaseServer } from './supabase/server';
import { analyse, qualification } from './brain';
import type { Attempt, TopicStat } from './types';

export async function studentData() {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  const since = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
  const [att, topics, streak, act, ach, cats] = await Promise.all([
    sb.from('attempts').select('*, tests(title, category_id)').eq('user_id', user!.id).eq('status', 'submitted').order('submitted_at', { ascending: false }).limit(60),
    sb.rpc('my_topic_stats'), sb.rpc('my_streak'),
    sb.from('daily_activity').select('*').eq('user_id', user!.id).gte('day', since).order('day'),
    sb.from('achievements').select('code, earned_at').eq('user_id', user!.id),
    sb.from('exam_categories').select('*').eq('active', true).order('name'),
  ]);
  const attempts = (att.data ?? []) as (Attempt & { tests: { title: string; category_id: string | null } | null })[];
  const stats = (topics.data ?? []) as TopicStat[];
  const st = (streak.data as number) ?? 0;
  const insight = analyse(stats, attempts, st);
  const qual = qualification(attempts, insight.consistency, insight.trend);
  const totals = stats.reduce((s, t) => ({ answered: s.answered + Number(t.answered), correct: s.correct + Number(t.correct) }), { answered: 0, correct: 0 });
  return { attempts, stats, streak: st, activity: (act.data ?? []) as { day: string; questions: number; correct: number; xp: number }[], achievements: (ach.data ?? []).map((a) => a.code as string), categories: cats.data ?? [], insight, qual, totals, userId: user!.id };
}

export const gradeFor = (m: number) => (m >= 90 ? 'A+' : m >= 80 ? 'A' : m >= 70 ? 'B+' : m >= 60 ? 'B' : m >= 50 ? 'C' : m > 0 ? 'D' : '–');
