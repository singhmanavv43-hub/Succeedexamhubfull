import { requireAdmin } from '@/lib/admin';
import { uploadMeme, toggleMeme, deleteMeme } from '../actions';
import { publicUrl } from '@/lib/util';
import { Empty } from '@/components/ui';
export default async function AdminMemes({ searchParams }: { searchParams: { error?: string } }) {
  const { sb } = await requireAdmin();
  const { data } = await sb.from('memes').select('*').order('created_at', { ascending: false });
  const col = (kind: string, title: string) => { const l = data?.filter((m) => m.kind === kind) ?? []; return (
    <section className="card"><h2 className="h-display mb-3 text-lg">{title} ({l.length})</h2>
      {l.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{l.map((m) => <div key={m.id} className={`overflow-hidden rounded-xl border border-line ${m.active ? '' : 'opacity-40'}`}><img src={publicUrl('memes', m.storage_path)} alt={m.caption ?? 'meme'} className="aspect-square w-full object-cover" />
        <div className="flex gap-1 p-1.5 text-xs"><form action={toggleMeme}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="active" value={m.active ? '0' : '1'} /><button className="btn-ghost !px-2 !py-1">{m.active ? 'Hide' : 'Show'}</button></form>
          <form action={deleteMeme}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="path" value={m.storage_path} /><button className="btn-ghost !px-2 !py-1 text-bad">Delete</button></form></div></div>)}</div> : <Empty>Koi custom meme nahi — default emoji reactions chal rahe hain.</Empty>}
      <form action={uploadMeme} className="mt-4 flex flex-wrap items-center gap-2"><input type="hidden" name="kind" value={kind} /><input type="file" name="file" accept="image/*" required className="text-xs" /><input name="caption" placeholder="Caption (optional)" className="input !w-44" /><button className="btn-primary !py-2">Upload</button></form></section>); };
  return (<div className="space-y-5"><h1 className="h-display text-3xl">Memes</h1><p className="text-sm text-mute">Sahi jawab par appreciation aur galat jawab par friendly (kisi ko neecha na dikhane wale) memes upload karo. Sirf apne ya license-free images use karo.</p>
    {searchParams.error && <p className="rounded-lg bg-bad/10 p-3 text-sm text-bad">{searchParams.error}</p>}<div className="grid gap-4 lg:grid-cols-2">{col('right', '✅ Correct-answer memes')}{col('wrong', '❌ Wrong-answer memes')}</div></div>);
}
