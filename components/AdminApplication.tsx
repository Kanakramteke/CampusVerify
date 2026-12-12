import Link from 'next/link';
import { DocTable, FullStudent, ProfileGrid, Timeline } from './panels';
import { ActionForm } from './ActionForm';
import { decideApplication } from '@/lib/actions/admin';
import { human } from '@/lib/constants';
import { fmt } from '@/lib/utils';
export function AdminApplication({ s, decide = true }: { s: FullStudent; decide?: boolean }) {
  const a = s.application!;
  return (<div className="space-y-6"><section className="card p-5"><ProfileGrid s={s} /></section><DocTable docs={a.documents} />
    <section className="card p-5"><h2 className="font-semibold mb-2">Teacher report</h2>{a.reports.length === 0 ? <p className="text-sm text-slate2">No report yet.</p> : a.reports.map((r) => <div key={r.id} className="text-sm mb-2"><b>{human(r.recommendation)}</b> · {r.teacher.user.fullName} · {fmt(r.submittedAt)}<p className="text-slate2">{r.summary}</p></div>)}</section>
    {decide && a.status === 'PENDING_ADMIN_APPROVAL' && <section className="card p-5"><h2 className="font-semibold mb-3">Final decision</h2>
      <ActionForm action={decideApplication} submitLabel="Record decision" className="space-y-3" confirmText="Record this decision?"><input type="hidden" name="applicationId" value={a.id} />
        <select name="decision" required className="input max-w-xs"><option value="">Decision…</option><option value="APPROVED">Approve & issue digital ID</option><option value="CORRECTION_REQUESTED">Request correction</option><option value="REJECTED">Reject</option></select>
        <textarea name="remarks" rows={2} placeholder="Reason (required for reject / correction)" className="input" />
        <fieldset className="text-sm"><legend className="label">For correction: documents to be re-uploaded</legend>{a.documents.map((d) => <label key={d.id} className="mr-4"><input type="checkbox" name="docIds" value={d.id} /> {d.type}</label>)}</fieldset></ActionForm></section>}
    <section className="card p-5"><h2 className="font-semibold mb-3">Timeline</h2><Timeline events={a.events} /></section>
    <Link href="/admin/students" className="underline text-sm">← All students</Link></div>);
}
