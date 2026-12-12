import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { requireStudent, Stepper, Timeline } from '@/components/panels';
import { PageHeader, StatusBadge } from '@/components/ui';
import { nextAction } from '@/lib/workflow';
import { fmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const u = await requireUser('STUDENT'); const a = (await requireStudent(u.id)).application!; const na = nextAction(a.status, a.documents);
  const fix = a.documents.filter((d) => ['NEEDS_CORRECTION', 'REJECTED'].includes(d.status));
  return (<><PageHeader title="Application status" sub={`Last updated ${fmt(a.updatedAt)}`}><StatusBadge status={a.status} /></PageHeader><Stepper status={a.status} />
    <div className="card p-5 my-6 flex justify-between items-center"><p><b>Next:</b> {na.text}</p><Link className="btn btn-primary" href={na.href}>Go</Link></div>
    {fix.length > 0 && <div className="card p-5 mb-6"><h2 className="font-semibold mb-2">Corrections needed</h2><ul className="text-sm space-y-1">{fix.map((d) => <li key={d.id}><Link className="underline" href="/student/documents">{d.type}</Link> — {d.versions[0]?.review?.remarks}</li>)}</ul></div>}
    <div className="card p-5"><h2 className="font-semibold mb-3">Timeline</h2><Timeline events={a.events} /></div></>);
}
