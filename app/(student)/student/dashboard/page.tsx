import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { requireStudent, Stepper, Timeline } from '@/components/panels';
import { PageHeader, Stat, StatusBadge } from '@/components/ui';
import { nextAction } from '@/lib/workflow';
import { fmt } from '@/lib/utils';
import { Bar, FadeIn } from '@/components/Motion';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const u = await requireUser('STUDENT'); const s = (await requireStudent(u.id)); const a = s.application!;
  const na = nextAction(a.status, a.documents); const docs = a.documents; const up = docs.length ? Math.round((docs.filter((d) => d.versions.length).length / docs.length) * 100) : 0; const filled = [s.phone, s.addressLine, s.city, s.state, s.pincode, s.guardianName, s.guardianPhone, s.dob]; const prof = Math.round((filled.filter(Boolean).length / filled.length) * 100);
  return (<>
    <PageHeader title={`Welcome, ${u.fullName.split(' ')[0]}`} sub={`Reference: ${a.referenceNo ?? 'Not submitted yet'} · Updated ${fmt(a.updatedAt)}`}><StatusBadge status={a.status} /></PageHeader>
    <div className="card p-5 mb-6 flex flex-wrap justify-between items-center gap-3"><div><p className="text-xs uppercase text-slate2">Next action</p><p className="font-medium">{na.text}</p></div><Link href={na.href} className="btn btn-primary">Continue</Link></div>
    <div className="grid sm:grid-cols-3 gap-4 mb-6"><Stat label="Required documents" value={docs.filter((d) => d.required).length} /><Stat label="Verified" value={docs.filter((d) => d.status === 'VERIFIED').length} /><Stat label="Need correction" value={docs.filter((d) => ['NEEDS_CORRECTION', 'REJECTED'].includes(d.status)).length} /></div>
    <div className="grid sm:grid-cols-2 gap-4 mb-6"><div className="card p-4"><p className="text-xs text-slate2 mb-2">Profile completion · {prof}%</p><Bar value={prof} /></div><div className="card p-4"><p className="text-xs text-slate2 mb-2">Documents uploaded · {up}%</p><Bar value={up} /></div></div>
    <div className="mb-6"><Stepper status={a.status} /></div>
    <div className="grid md:grid-cols-2 gap-6"><div className="card p-5"><h2 className="font-semibold mb-3">Document checklist</h2><ul className="space-y-2 text-sm">{docs.map((d) => <li key={d.id} className="flex justify-between"><span>{d.type}</span>{d.versions.length ? <StatusBadge status={d.status} /> : <span className="text-slate2">Missing</span>}</li>)}</ul></div>
      <div className="card p-5"><h2 className="font-semibold mb-3">Recent updates</h2><Timeline events={a.events.slice(0, 5)} /></div></div></>);
}
