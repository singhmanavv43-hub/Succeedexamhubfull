import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LayoutDashboard, FileText, Trophy, Bookmark, LineChart, Brain, Zap, LogOut, Shield, UserCircle, Upload, Users, Smile, FolderTree, BarChart3, ListChecks } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { supabaseServer } from '@/lib/supabase/server';
import { levelProgress } from '@/lib/xp';
import { signOut } from '@/app/(auth)/actions';
import type { Profile } from '@/lib/types';

const STUDENT = [['/dashboard', 'Dashboard', LayoutDashboard], ['/tests', 'Tests', FileText], ['/practice', 'Daily Practice', Zap], ['/brain', 'Knowledge Brain', Brain], ['/bookmarks', 'Smart Bookmarks', Bookmark], ['/leaderboard', 'Leaderboard', Trophy], ['/analytics', 'Analytics', LineChart], ['/profile', 'Profile', UserCircle]] as const;
const ADMIN = [['/admin', 'Overview', BarChart3], ['/admin/upload', 'PDF Upload', Upload], ['/admin/tests', 'Tests', ListChecks], ['/admin/memes', 'Memes', Smile], ['/admin/students', 'Students', Users], ['/admin/categories', 'Categories', FolderTree]] as const;

export async function getProfile(): Promise<Profile> {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  const { data } = await sb.from('profiles').select('*').eq('id', user.id).single();
  if (!data) redirect('/login');
  return data as Profile;
}

export default async function Shell({ children, admin }: { children: React.ReactNode; admin?: boolean }) {
  const p = await getProfile();
  const lv = levelProgress(p.xp);
  const items = admin ? ADMIN : STUDENT;
  return (
    <div className="mx-auto grid min-h-screen max-w-[1400px] lg:grid-cols-[250px_1fr]">
      <aside className="border-line bg-surface/70 p-4 backdrop-blur lg:sticky lg:top-0 lg:h-screen lg:border-r">
        <div className="mb-5 flex items-center justify-between"><Logo href={admin ? '/admin' : '/dashboard'} /><div className="lg:hidden"><ThemeToggle /></div></div>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {items.map(([href, label, Icon]) => (
            <Link key={href} href={href} className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-mute transition hover:bg-raised hover:text-ink"><Icon className="size-4" />{label}</Link>
          ))}
          {p.role === 'admin' && <Link href={admin ? '/dashboard' : '/admin'} className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-plasma hover:bg-raised"><Shield className="size-4" />{admin ? 'Student view' : 'Admin Panel'}</Link>}
        </nav>
        {!admin && (
          <div className="mt-5 hidden rounded-2xl border border-line bg-raised p-3 lg:block">
            <div className="flex items-center justify-between text-xs"><b>Level {lv.level}</b><span className="text-mute">{p.xp} XP</span></div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-volt" style={{ width: `${lv.pct}%` }} /></div>
            <div className="mt-1 text-[10px] text-mute">{lv.need - lv.into} XP to level {lv.level + 1}</div>
          </div>
        )}
        <div className="mt-4 hidden items-center gap-2 lg:flex"><ThemeToggle />
          <form action={signOut} className="flex-1"><button className="btn-ghost w-full"><LogOut className="size-4" />Logout</button></form></div>
      </aside>
      <main className="min-w-0 p-4 sm:p-7">{children}</main>
    </div>
  );
}
