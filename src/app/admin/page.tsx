import { requireAdmin } from '@/lib/admin';
import { Stat } from '@/components/ui';
export default async function AdminHome() {
  const { sb } = await requireAdmin();
  const { data } = await sb.rpc('platform_stats');
  const { data: drafts } = await sb.from('tests').select('id', { count: 'exact', head: true }).eq('status', 'draft');
  const s = (data ?? {}) as Record<string, number>;
  return (
    <div className="space-y-5"><h1 className="h-display text-3xl">Platform overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Students" value={s.students ?? 0} /><Stat label="Published tests" value={s.tests_published ?? 0} /><Stat label="Attempts (total)" value={s.attempts ?? 0} sub={`${s.attempts_7d ?? 0} pichhle 7 din me`} /><Stat label="Avg accuracy" value={`${s.avg_accuracy ?? 0}%`} /></div>
      <div className="card text-sm text-mute">Kaam shuru karne ke liye <b className="text-ink">PDF Upload</b> se paper daalo → <b className="text-ink">Tests</b> me questions aur answer-key verify karo → publish karo. Unverified test kabhi publish nahi hota (database level par bhi roka gaya hai).</div></div>
  );
}
