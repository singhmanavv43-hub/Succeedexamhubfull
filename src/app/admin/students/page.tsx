import { requireAdmin } from '@/lib/admin';
import { listEmails, setRole } from '../actions';
export default async function Students({ searchParams }: { searchParams: { error?: string } }) {
  const { sb, user } = await requireAdmin();
  const [{ data: ps }, { data: at }, emails] = await Promise.all([sb.from('profiles').select('*').order('created_at', { ascending: false }), sb.from('attempts').select('user_id,verified,score,max_score').eq('status', 'submitted'), listEmails()]);
  const st = new Map<string, { n: number; best: number }>();
  (at ?? []).forEach((a) => { const e = st.get(a.user_id) ?? { n: 0, best: 0 }; e.n++; if (a.verified && a.max_score) e.best = Math.max(e.best, Math.round((Math.max(0, a.score) / a.max_score) * 100)); st.set(a.user_id, e); });
  return (<div><h1 className="h-display mb-4 text-3xl">Students</h1>{searchParams.error && <p className="mb-3 rounded-lg bg-bad/10 p-3 text-sm text-bad">{searchParams.error}</p>}
    <div className="card overflow-x-auto !p-2"><table className="w-full text-sm"><thead className="text-left text-xs text-mute"><tr><th className="p-2">Naam</th><th>Email</th><th>XP</th><th>Tests</th><th>Best verified %</th><th>Role</th></tr></thead><tbody className="divide-y divide-line">
      {ps?.map((p) => <tr key={p.id}><td className="p-2 font-medium">{p.name}</td><td className="text-mute">{emails.get(p.id)}</td><td>{p.xp}</td><td>{st.get(p.id)?.n ?? 0}</td><td>{st.get(p.id)?.best ?? '–'}</td>
        <td><form action={setRole} className="flex items-center gap-2"><input type="hidden" name="id" value={p.id} /><input type="hidden" name="role" value={p.role === 'admin' ? 'student' : 'admin'} /><span className="chip">{p.role}</span>{p.id !== user.id && <button className="text-xs text-volt">{p.role === 'admin' ? 'Demote' : 'Make admin'}</button>}</form></td></tr>)}</tbody></table></div></div>);
}
