import { requireUser } from '@/lib/auth';
import { Shell } from '@/components/Shell';
import { nav } from '@/components/panels';
export default async function L({ children }: { children: React.ReactNode }) { const u = await requireUser('STUDENT'); return <Shell user={u} items={nav.student}>{children}</Shell>; }
