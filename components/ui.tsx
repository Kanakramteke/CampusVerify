import Link from 'next/link';
import { human } from '@/lib/constants';
import { GraduationCap, ShieldCheck } from 'lucide-react';
export function Logo({ light = false }: { light?: boolean }) {
  return (<Link href="/" className="flex items-center gap-2"><GraduationCap className={light ? 'text-white' : 'text-ink'} size={30} /><span className="leading-tight"><b className={`block text-lg ${light ? 'text-white' : 'text-ink'}`}>CampusVerify</b><span className={`block text-[10px] ${light ? 'text-mute' : 'text-slate2'}`}>Verify, validate, empower students.</span></span></Link>);
}
export function StatusBadge({ status }: { status?: string | null }) {
  const s = status ?? '';
  const solid = ['VERIFIED', 'ACTIVE'].includes(s); const mid = ['PENDING_ADMIN_APPROVAL', 'UNDER_TEACHER_REVIEW', 'RESUBMITTED'].includes(s); const alert = ['REJECTED', 'NEEDS_CORRECTION', 'CORRECTION_REQUIRED', 'FLAGGED', 'REVOKED', 'SUSPENDED'].includes(s);
  const cls = solid ? 'bg-ink text-white border-ink' : mid ? 'bg-slate2 text-white border-slate2' : alert ? 'bg-white text-ink border-ink border-dashed' : 'bg-soft text-slate2 border-mute';
  return <span className={`inline-block rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${cls}`}>{human(s)}</span>;
}
export const PageHeader = ({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-semibold">{title}</h1>{sub && <p className="text-sm text-slate2 mt-1">{sub}</p>}</div><div className="flex gap-2">{children}</div></div>
);
export const Stat = ({ label, value, href }: { label: string; value: number | string; href?: string }) => {
  const c = (<div className="card p-4"><p className="text-xs uppercase tracking-wide text-slate2">{label}</p><p className="text-3xl font-semibold mt-1">{value}</p></div>);
  return href ? <Link href={href}>{c}</Link> : c;
};
export const Empty = ({ text }: { text: string }) => <div className="card p-10 text-center text-sm text-slate2">{text}</div>;
export const Field = ({ label, name, type = 'text', defaultValue, required = true, placeholder, readOnly }: { label: string; name: string; type?: string; defaultValue?: string | number | null; required?: boolean; placeholder?: string; readOnly?: boolean }) => (
  <div><label className="label" htmlFor={name}>{label}{required && ' *'}</label><input id={name} name={name} type={type} defaultValue={defaultValue ?? ''} required={required} placeholder={placeholder} readOnly={readOnly} className="input" /></div>
);
export const Select = ({ label, name, options, defaultValue, required = true }: { label: string; name: string; options: { value: string | number; label: string }[]; defaultValue?: string | number; required?: boolean }) => (
  <div><label className="label" htmlFor={name}>{label}{required && ' *'}</label><select id={name} name={name} defaultValue={defaultValue ?? ''} required={required} className="input"><option value="">Select…</option>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></div>
);
export const Trust = () => (<p className="flex items-center gap-2 text-xs text-slate2"><ShieldCheck size={14} /> Documents are stored privately and visible only to authorised staff.</p>);
