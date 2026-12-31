import { requireAdmin } from '@/lib/admin';
import { saveCategory } from '../actions';
export default async function Categories() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from('exam_categories').select('*').order('name');
  return (<div className="space-y-4"><h1 className="h-display text-3xl">Exam categories</h1><p className="text-sm text-mute">Exam date set karne par students ko dashboard me "din bache" dikhta hai.</p>
    <div className="card space-y-2">{data?.map((c) => <form key={c.id} action={saveCategory} className="flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={c.id} /><input name="name" defaultValue={c.name} className="input !w-44" /><input type="date" name="date" defaultValue={c.exam_date ?? ''} className="input !w-44" />
      <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="active" defaultChecked={c.active} value="on" />Active</label><button className="btn-ghost !py-2">Save</button></form>)}
      <form action={saveCategory} className="flex flex-wrap items-center gap-2 border-t border-line pt-3"><input name="name" placeholder="Nayi category (jaise 'CAT')" className="input !w-60" required /><input type="date" name="date" className="input !w-44" /><button className="btn-primary !py-2">+ Jodo</button></form></div></div>);
}
