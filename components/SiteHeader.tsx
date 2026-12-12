import Link from 'next/link';
import { Logo } from './ui';
import { ArrowRight } from 'lucide-react';
export function SiteHeader({ active = 'Home', cta = 'register' }: { active?: string; cta?: 'register' | 'login' }) {
  const links = [['Home', '/'], ['Features', '/#features'], ['About', '/#how'], ['Contact', '/support']];
  return (
    <header className="bg-white/90 backdrop-blur border-b border-mute/50 sticky top-0 z-20"><div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
      <Logo />
      <nav className="hidden md:flex gap-8 text-sm font-medium">{links.map(([l, h]) => <Link key={l} href={h} className={`pb-1 border-b-2 ${active === l ? 'border-ink text-ink' : 'border-transparent text-slate2 hover:text-ink'}`}>{l}</Link>)}</nav>
      <div className="flex gap-2">{cta === 'register' ? <><Link href="/login" className="btn btn-secondary py-1.5">Login</Link><Link href="/register" className="btn btn-primary py-1.5">Register <ArrowRight size={14} /></Link></> : <Link href="/login" className="btn btn-primary py-1.5">Login <ArrowRight size={14} /></Link>}</div>
    </div></header>
  );
}
