import { requireUser } from '@/lib/auth';
import { DocTable, requireStudent, ProfileGrid, Timeline } from '@/components/panels';
import { PageHeader, StatusBadge } from '@/components/ui';
import { human } from '@/lib/constants';
import { fmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const u = await requireUser('STUDENT'); const s = (await requireStudent(u.id)); const a = s.application!;
  return (<><PageHeader title="Application details" sub={`Reference ${a.referenceNo ?? '—'} · Submitted ${fmt(a.submittedAt)}`}><StatusBadge status={a.status} /></PageHeader>
    <section className="card p-5 mb-6"><h2 className="font-semibold mb-3">Submitted details (read-only)</h2><ProfileGrid s={s} /></section>
    <h2 className="font-semibold mb-2">Documents & review results</h2><DocTable docs={a.documents} />
    {a.decisions.length > 0 && <section className="card p-5 mt-6"><h2 className="font-semibold mb-2">Admin decisions</h2>{a.decisions.map((d) => <p key={d.id} className="text-sm">{fmt(d.decidedAt)} — <b>{human(d.decision)}</b>{d.remarks && `: ${d.remarks}`}</p>)}</section>}
    <section className="card p-5 mt-6"><h2 className="font-semibold mb-3">Correction & resubmission history</h2><Timeline events={a.events} /></section></>);
}
