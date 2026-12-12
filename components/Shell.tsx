import Link from 'next/link';
import { Bell } from 'lucide-react';
import { prisma } from '@/lib/db';
import { logout } from '@/lib/actions/auth';
import { Logo } from './ui';
import { Nav } from './Nav';
export type NavItem = { href: string; label: string; icon: string };
export async function Shell({ user, items, cohort, children }: { user: { id: string; fullName: string; role: string }; items: NavItem[]; cohort?: string; children: React.ReactNode }) {
  const unread = await prisma.notification.count({ where: { userId: user.id, readAt: null } });
  const base = user.role.toLowerCase();
  return (
    <div className="min-h-screen md:flex">
      <aside className="md:w-60 md:min-h-screen bg-ink text-white md:fixed md:inset-y-0 p-4 flex md:flex-col gap-4 overflow-x-auto">
        <div className="hidden md:block mb-4"><Logo light /></div>
        <Nav items={items} />
        <div className="hidden md:block mt-auto text-xs text-mute">{user.role === 'TEACHER' ? 'Class Teacher portal' : user.role === 'ADMIN' ? 'Admin portal' : 'Student portal'}</div>
      </aside>
      <div className="md:ml-60 flex-1 min-w-0">
        <header className="bg-white border-b border-mute/60 px-6 py-3 flex items-center justify-between gap-3 sticky top-0 z-10">
          <div className="text-sm text-slate2">{cohort ?? 'CampusVerify'}</div>
          <div className="flex items-center gap-4 text-sm">
            <Link href={`/${base}/notifications`} className="relative" aria-label="Notifications"><Bell size={20} />{unread > 0 && <span className="absolute -top-2 -right-2 bg-ink text-white text-[10px] rounded-full px-1.5">{unread}</span>}</Link>
            <Link href="/account/settings" className="font-medium hover:underline">{user.fullName}</Link>
            <Link href="/support" className="text-slate2 hover:underline">Help</Link>
            <form action={logout}><button className="btn btn-secondary py-1">Sign out</button></form>
          </div>
        </header>
        <main className="p-6 max-w-6xl">{children}</main>
      </div>
    </div>
  );
}
