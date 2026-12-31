import { getProfile } from '@/components/Shell';
import { supabaseServer } from '@/lib/supabase/server';
import { updateProfile } from '../actions';
import { levelProgress } from '@/lib/xp';
import { signOut } from '@/app/(auth)/actions';

export default async function Profile() {
  const p = await getProfile(), sb = supabaseServer();
  const [{ data: cats }, { data: { user } }] = await Promise.all([sb.from('exam_categories').select('id,name').eq('active', true), sb.auth.getUser()]);
  const lv = levelProgress(p.xp);
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="h-display text-3xl">Profile & settings</h1>
      <form action={updateProfile} className="card">
        <label className="label" htmlFor="name">Naam</label><input id="name" name="name" defaultValue={p.name} className="input" required minLength={2} maxLength={60} />
        <label className="label">Email</label><input value={user?.email ?? ''} disabled className="input opacity-60" />
        <label className="label" htmlFor="target">Target exam</label><select id="target" name="target" defaultValue={p.target_exam ?? ''} className="input"><option value="">— chuno —</option>{cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button className="btn-primary mt-5">Save</button>
      </form>
      <div className="card text-sm"><b>Level {lv.level}</b> · {p.xp} XP<p className="mt-1 text-mute">Password badalna hai? <a className="text-volt" href="/forgot">Reset link mangwao</a>.</p></div>
      <form action={signOut}><button className="btn-ghost">Logout</button></form>
    </div>
  );
}
