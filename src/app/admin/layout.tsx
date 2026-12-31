import Shell from '@/components/Shell';
import { requireAdmin } from '@/lib/admin';
export default async function AdminLayout({ children }: { children: React.ReactNode }) { await requireAdmin(); return <Shell admin>{children}</Shell>; }
