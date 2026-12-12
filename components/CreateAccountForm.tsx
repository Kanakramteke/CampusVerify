'use client';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { toast } from 'sonner';
import { createAccount } from '@/lib/actions/auth';
export function CreateAccountForm() {
  const [show, setShow] = useState(false); const [show2, setShow2] = useState(false); const [pending, start] = useTransition(); const [err, setErr] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); setErr(''); if (fd.get('password') !== fd.get('confirm')) { setErr('Passwords do not match.'); return; } start(async () => { const r = await createAccount(fd); if (r && !r.ok) { setErr(r.message); toast.error(r.message); } }); }} className="space-y-4">
      <div className="relative"><User size={16} className="absolute left-3 top-3 text-slate2" /><input name="fullName" required minLength={3} autoComplete="name" aria-label="Full name" placeholder="Full Name" className="input pl-9" /></div>
      <div className="relative"><Mail size={16} className="absolute left-3 top-3 text-slate2" /><input name="email" type="email" required autoComplete="email" aria-label="Email or college email ID" placeholder="Email / College Email ID" className="input pl-9" /></div>
      <div className="relative"><Lock size={16} className="absolute left-3 top-3 text-slate2" /><input name="password" required minLength={8} autoComplete="new-password" aria-label="Password" type={show ? 'text' : 'password'} placeholder="Password (min 8 characters)" className="input pl-9 pr-10" /><button type="button" onClick={() => setShow(!show)} aria-label="Toggle password visibility" className="absolute right-3 top-2.5 text-slate2">{show ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
      <div className="relative"><Lock size={16} className="absolute left-3 top-3 text-slate2" /><input name="confirm" required minLength={8} autoComplete="new-password" aria-label="Confirm password" type={show2 ? 'text' : 'password'} placeholder="Confirm Password" className="input pl-9 pr-10" /><button type="button" onClick={() => setShow2(!show2)} aria-label="Toggle confirm password visibility" className="absolute right-3 top-2.5 text-slate2">{show2 ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
      {err && <p role="alert" className="text-sm border border-ink border-dashed rounded p-2">{err}</p>}
      <button className="btn btn-primary w-full py-2.5" disabled={pending}>{pending ? 'Creating account…' : <>Create Account <ArrowRight size={15} /></>}</button>
      <p className="text-xs text-center text-slate2">Already have an account? <Link className="underline font-semibold text-ink" href="/login">Login Now</Link></p>
    </form>
  );
}
