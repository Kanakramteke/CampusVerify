'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, User, FileText, Activity, ClipboardList, BadgeCheck, Bell, Users, History, Building2, Network, ShieldCheck, BarChart3, Settings, LifeBuoy, ClipboardEdit } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
const I: Record<string, LucideIcon> = { dash: LayoutDashboard, user: User, file: FileText, activity: Activity, list: ClipboardList, id: BadgeCheck, bell: Bell, users: Users, history: History, building: Building2, network: Network, shield: ShieldCheck, chart: BarChart3, settings: Settings, help: LifeBuoy, ClipboardEdit };
export function Nav({ items }: { items: { href: string; label: string; icon: string }[] }) {
  const p = usePathname();
  return (<nav className="flex md:flex-col gap-1 text-sm">{items.map((i) => { const A = I[i.icon] ?? LayoutDashboard; const on = p === i.href || p.startsWith(i.href + '/'); return (<Link key={i.href} href={i.href} className={`flex items-center gap-2 rounded-md px-3 py-2 whitespace-nowrap ${on ? 'bg-slate2 text-white' : 'text-mute hover:text-white hover:bg-slate2/50'}`}><A size={16} />{i.label}</Link>); })}</nav>);
}
