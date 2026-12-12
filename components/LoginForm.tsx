'use client';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Eye, EyeOff, GraduationCap, Lock, Mail, ShieldCheck, User, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { login } from '@/lib/actions/auth';
const ROLES = [['STUDENT', 'Student', GraduationCap], ['TEACHER', 'Teacher', User], ['ADMIN', 'Admin', ShieldCheck]] as const;
export function LoginForm() {
  const [role, setRole] = useState<string>('STUDENT'); const [show, setShow] = useState(false); const [pending, start] = useTransition(); const [err, setErr] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); fd.set('role', role); setErr(''); start(async () => { const r = await login(fd); if (r && !r.ok) { setErr(r.message); toast.error(r.message); } }); }} className="space-y-4">
      <div role="tablist" aria-label="Choose your role" className="grid grid-cols-3 gap-2">{ROLES.map(([v, l, I]) => (<button type="button" role="tab" aria-selected={role === v} key={v} onClick={() => setRole(v)} className={`rounded-md border py-2 text-xs font-semibold flex flex-col items-center gap-1 transition ${role === v ? 'bg-ink text-white border-ink' : 'bg-white text-slate2 border-mute hover:border-slate2'}`}><I size={16} />{l}</button>))}</div>
      <div className="relative"><Mail size={16} className="absolute left-3 top-3 text-slate2" /><input name="identifier" required aria-label="Email or college ID" placeholder="Email / College ID" className="input pl-9" /></div>
      <div className="relative"><Lock size={16} className="absolute left-3 top-3 text-slate2" /><input name="password" required aria-label="Password" type={show ? 'text' : 'password'} placeholder="Password" className="input pl-9 pr-10" /><button type="button" onClick={() => setShow(!show)} aria-label="Toggle password visibility" className="absolute right-3 top-2.5 text-slate2">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
      <div className="flex justify-between text-xs"><label className="flex items-center gap-2 text-slate2"><input type="checkbox" name="remember" /> Remember Me</label><Link href="/forgot-password" className="underline font-medium">Forgot Password?</Link></div>
      {err && <p role="alert" className="text-sm border border-ink border-dashed rounded p-2">{err}</p>}
      <button className="btn btn-primary w-full py-2.5" disabled={pending}>{pending ? 'Signing in…' : <>Sign In <ArrowRight size={15} /></>}</button>
    </form>
  );
}
