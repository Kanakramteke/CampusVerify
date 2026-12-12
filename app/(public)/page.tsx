import Link from 'next/link';
import { ArrowRight, BadgeCheck, BarChart3, Bell, Database, FileCheck2, Github, Linkedin, ShieldCheck, Twitter, UserPlus, Youtube } from 'lucide-react';
import { Logo } from '@/components/ui';
import { SiteHeader } from '@/components/SiteHeader';
import { HeroIllustration, CampusSilhouette } from '@/components/Illustrations';
import { FadeIn, HoverCard } from '@/components/Motion';
export default function Landing() {
  const feats = [[UserPlus, 'Digital Student Registration', 'Register easily online'], [FileCheck2, 'Document Verification', 'Ensure authenticity'], [BarChart3, 'Student Profile Management', 'Keep your data updated'], [Bell, 'Verification Status Tracking', 'Track your application'], [Database, 'Centralized Student Records', 'Secure & organized']] as const;
  const steps = [[UserPlus, 'Register', 'Create your account with required details.'], [FileCheck2, 'Get Verified', 'Your class teacher and admin verify your documents.'], [BadgeCheck, 'Access Benefits', 'Receive your digital student ID with QR.']] as const;
  return (
    <div className="page-bg">
      <SiteHeader />
      <section className="max-w-6xl mx-auto px-6 pt-14 pb-16 grid md:grid-cols-2 gap-10 items-center">
        <FadeIn><span className="inline-flex items-center gap-2 text-xs bg-white border border-mute/60 rounded-full px-3 py-1 text-slate2"><ShieldCheck size={14} /> Trusted by Colleges & Universities</span>
          <h1 className="text-5xl md:text-6xl font-bold mt-5 leading-[1.05]">CampusVerify</h1>
          <p className="text-3xl md:text-4xl text-slate2 mt-2 leading-tight">Verify, validate,<br />empower students.</p>
          <p className="text-slate2 mt-5 max-w-md">A smart and secure platform to register, verify and manage student information effortlessly.</p>
          <div className="mt-7 flex gap-3"><Link href="/login" className="btn btn-primary px-6">Login <ArrowRight size={15} /></Link><Link href="/register" className="btn btn-secondary px-6 bg-white">Register Now</Link></div></FadeIn>
        <FadeIn delay={0.15}><HeroIllustration /></FadeIn>
      </section>
      <section id="features" className="max-w-6xl mx-auto px-6 pb-16"><FadeIn><p className="text-center text-xs tracking-[.3em] text-slate2 mb-2">— OUR FEATURES —</p><h2 className="text-center text-2xl font-bold mb-8">Everything You Need in One Place</h2></FadeIn>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">{feats.map(([I, t, d], i) => (<FadeIn key={t} delay={i * 0.06}><HoverCard className="card p-5 text-center h-full"><span className="inline-grid place-items-center h-11 w-11 rounded-md bg-soft border border-mute/60 mb-3"><I size={20} className="text-ink" /></span><h3 className="font-semibold text-sm">{t}</h3><p className="text-xs text-slate2 mt-1">{d}</p></HoverCard></FadeIn>))}</div></section>
      <section id="how" className="max-w-6xl mx-auto px-6 pb-16"><FadeIn><p className="text-xs tracking-[.3em] text-slate2 mb-2">— HOW IT WORKS —</p><h2 className="text-2xl font-bold mb-6">A Simple 3-Step Process</h2></FadeIn>
        <div className="grid md:grid-cols-[1fr_340px] gap-6 items-center"><div className="grid sm:grid-cols-3 gap-3 items-stretch">{steps.map(([I, t, d], i) => (<FadeIn key={t} delay={i * 0.08}><div className="card p-5 h-full text-center relative"><span className="absolute -top-3 left-1/2 -translate-x-1/2 h-6 w-6 rounded-full bg-ink text-white text-xs grid place-items-center">{i + 1}</span><I className="mx-auto text-ink mb-2" /><h3 className="font-semibold">{t}</h3><p className="text-xs text-slate2 mt-1">{d}</p></div></FadeIn>))}</div>
          <FadeIn delay={0.2}><div className="rounded-xl bg-white border border-mute/60 p-4"><CampusSilhouette className="w-full h-44" /></div></FadeIn></div>
        <p className="text-sm text-slate2 mt-5">Two-stage review: your class teacher (department + year) checks documents first, then the admin gives the final approval.</p></section>
      <section className="max-w-6xl mx-auto px-6 pb-14"><div className="card p-8 flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl font-bold">Your data stays private</h2><p className="text-sm text-slate2 mt-1 max-w-xl">Documents are stored privately and visible only to authorised staff. Public QR checks reveal only minimal, non-sensitive details.</p></div><Link href="/register" className="btn btn-primary">Get started</Link></div></section>
      <footer className="bg-ink text-white"><div className="max-w-6xl mx-auto px-6 py-10 grid sm:grid-cols-4 gap-8 text-sm"><div className="sm:col-span-1"><Logo light /></div>
        <div><p className="font-semibold mb-2">Quick Links</p><ul className="space-y-1 text-mute"><li><Link href="/">Home</Link></li><li><Link href="/#features">Features</Link></li><li><Link href="/#how">About</Link></li><li><Link href="/support">Contact</Link></li></ul></div>
        <div><p className="font-semibold mb-2">Support</p><ul className="space-y-1 text-mute"><li><Link href="/support">FAQ</Link></li><li><Link href="/support">Help Center</Link></li><li><Link href="/support">Contact Us</Link></li></ul></div>
        <div><p className="font-semibold mb-2">Follow Us</p><div className="flex gap-3 text-mute"><Github size={18} /><Linkedin size={18} /><Youtube size={18} /><Twitter size={18} /></div></div></div>
        <div className="border-t border-slate2 text-xs text-mute max-w-6xl mx-auto px-6 py-4 flex justify-between"><span>© {new Date().getFullYear()} CampusVerify. All rights reserved.</span><span>Built for a Smarter Campus</span></div></footer>
    </div>
  );
}
