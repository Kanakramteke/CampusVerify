'use client';
import { useRef, useState, useTransition } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, FileText, Phone, ShieldCheck, Users, User } from 'lucide-react';
import { toast } from 'sonner';
import { completeStudentRegistration } from '@/lib/actions/auth';
type Opt = { value: string; label: string };
const STEPS = [['Personal Information', User], ['Contact Details', Phone], ['Academic Details', BookOpen], ['Parent Details', Users], ['Documents', FileText], ['Review & Submit', ShieldCheck]] as const;
function F({ label, name, type = 'text', options, required = true, placeholder }: { label: string; name: string; type?: string; options?: Opt[]; required?: boolean; placeholder?: string }) {
  return (<div><label htmlFor={name} className="label">{label}{required && ' *'}</label>{options ? <select id={name} name={name} required={required} defaultValue="" className="input"><option value="">Select {label}</option>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select> : <input id={name} name={name} type={type} required={required} placeholder={placeholder ?? `Enter ${label.toLowerCase()}`} className="input" />}</div>);
}
export function RegisterWizard({ deps, courses, sessions, fullName, email }: { deps: Opt[]; courses: Opt[]; sessions: Opt[]; fullName: string; email: string }) {
  const [step, setStep] = useState(0); const [pending, start] = useTransition(); const form = useRef<HTMLFormElement>(null);
  const yr = [1, 2, 3, 4].map((y) => ({ value: String(y), label: `Year ${y}` })); const sem = [1, 2, 3, 4, 5, 6, 7, 8].map((y) => ({ value: String(y), label: `Semester ${y}` }));
  const stepOk = () => { const box = form.current?.querySelector(`[data-step="${step}"]`); const els = Array.from(box?.querySelectorAll('input,select') ?? []) as HTMLInputElement[]; for (const el of els) if (!el.reportValidity()) return false; return true; };
  const [Icon, title] = [STEPS[step][1], STEPS[step][0]];
  const pane = (i: number) => (i === step ? 'grid sm:grid-cols-2 gap-4' : 'hidden');
  return (
    <div className="max-w-5xl">
      <ol className="flex justify-between mb-8 relative" aria-label="Progress">{STEPS.map(([l], i) => (<li key={l} className="flex-1 flex flex-col items-center text-center relative">{i > 0 && <span className={`absolute top-4 right-1/2 w-full h-px ${i <= step ? 'bg-ink' : 'bg-mute'}`} />}<span className={`relative z-10 h-8 w-8 rounded-full grid place-items-center text-xs font-bold border ${i < step ? 'bg-ink text-white border-ink' : i === step ? 'bg-ink text-white border-ink ring-4 ring-mute/50' : 'bg-white text-slate2 border-mute'}`}>{i < step ? <Check size={14} /> : i + 1}</span><span className={`mt-2 text-[11px] hidden sm:block ${i === step ? 'font-semibold text-ink' : 'text-slate2'}`}>{l}</span></li>))}</ol>
      <div className="grid md:grid-cols-[220px_1fr] gap-8">
        <div className="hidden md:flex flex-col items-center text-center pt-4"><div className="h-40 w-40 rounded-full bg-mute/30 grid place-items-center"><User size={64} className="text-slate2" /></div><p className="script text-slate2 mt-4 text-sm">“Your journey towards a verified campus starts here.”</p></div>
        <div><h1 className="text-2xl font-bold">Student Registration</h1><p className="text-sm text-slate2 mb-4">Complete your details below. Your account is already created.</p>
          <form ref={form} onSubmit={(e) => { e.preventDefault(); if (step < 5) return; if (!stepOk()) return; const fd = new FormData(form.current!); start(async () => { const r = await completeStudentRegistration(fd); if (r && !r.ok) toast.error(r.message); }); }} className="card p-6">
            <h2 className="font-semibold flex items-center gap-2 mb-4"><Icon size={18} /> {title}</h2>
            <div data-step="0" className={pane(0)}><div><label className="label">Full Name</label><input value={fullName} readOnly aria-readonly="true" className="input bg-soft" /></div><F label="Date of Birth" name="dob" type="date" /><F label="Gender" name="gender" options={['Female', 'Male', 'Other'].map((x) => ({ value: x, label: x }))} /><F label="Blood Group" name="bloodGroup" required={false} options={['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((x) => ({ value: x, label: x }))} /></div>
            <div data-step="1" className={pane(1)}><div><label className="label">Email</label><input value={email} readOnly aria-readonly="true" className="input bg-soft" /></div><F label="Phone" name="phone" /><F label="Address" name="addressLine" /><F label="City" name="city" /><F label="State" name="state" /><F label="Pincode" name="pincode" /></div>
            <div data-step="2" className={pane(2)}><F label="Enrollment Number" name="enrollmentNo" /><F label="Department" name="departmentId" options={deps} /><F label="Course / Program" name="courseId" options={courses} /><F label="Academic Session" name="sessionId" options={sessions} /><F label="Academic Year" name="academicYear" options={yr} /><F label="Semester" name="semester" options={sem} /></div>
            <div data-step="3" className={pane(3)}><F label="Guardian Name" name="guardianName" /><F label="Relation" name="guardianRelation" /><F label="Guardian Phone" name="guardianPhone" /></div>
            <div data-step="4" className={step === 4 ? 'block' : 'hidden'}><p className="text-sm text-slate2">You'll upload these right after saving your registration (PDF/JPG/PNG, max 5 MB each):</p><ul className="mt-3 space-y-2 text-sm">{['Passport-size photograph', 'College admission letter / ID', 'Previous marksheet', 'Address proof'].map((d) => <li key={d} className="flex items-center gap-2"><FileText size={14} className="text-slate2" />{d}</li>)}</ul></div>
            <div data-step="5" className={step === 5 ? 'block' : 'hidden'}><p className="text-sm text-slate2">Review your details using Back, then save your registration. Your class teacher access is determined by the administrator's department, year and session mapping. By continuing you consent to your details being processed for verification by your institution.</p></div>
            <div className="mt-6 flex justify-between"><button type="button" className="btn btn-secondary" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={15} /> Back</button>
              {step < 5 ? <button type="button" className="btn btn-primary" onClick={() => stepOk() && setStep(step + 1)}>Next: {STEPS[step + 1][0]} <ArrowRight size={15} /></button> : <button className="btn btn-primary" disabled={pending}>{pending ? 'Saving…' : 'Save registration & continue'}</button>}</div>
          </form></div></div></div>
  );
}
