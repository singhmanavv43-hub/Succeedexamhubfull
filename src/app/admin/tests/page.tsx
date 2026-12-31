import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { Empty } from '@/components/ui';
export default async function AdminTests() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from('tests').select('*, questions(id, verified), exam_categories(name)').order('created_at', { ascending: false });
  return (
    <div><div className="mb-4 flex items-center justify-between"><h1 className="h-display text-3xl">Tests</h1><Link href="/admin/upload" className="btn-primary">+ PDF Upload</Link></div>
      {data?.length ? <div className="card divide-y divide-line !p-2">{data.map((t) => { const v = t.questions.filter((q: { verified: boolean }) => q.verified).length; return (
        <Link key={t.id} href={`/admin/tests/${t.id}`} className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-raised"><div className="min-w-0 flex-1"><div className="truncate font-medium">{t.title}</div><div className="text-xs text-mute">{t.exam_categories?.name ?? 'Custom'} · {t.questions.length} Q · {t.duration_min} min</div></div>
          <span className="chip">{v}/{t.questions.length} verified</span><span className={`chip ${t.status === 'published' ? '!border-ok !text-ok' : '!border-warn !text-warn'}`}>{t.status === 'published' ? 'Live' : 'Draft'}</span></Link>); })}</div> : <Empty>Abhi koi test nahi. PDF upload karo.</Empty>}</div>
  );
}
