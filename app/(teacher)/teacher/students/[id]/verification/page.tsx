import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { teacherCanSee } from '@/lib/scope';
import { getStudent, ProfileGrid, Timeline } from '@/components/panels';
import { PageHeader, StatusBadge } from '@/components/ui';
import { ActionForm } from '@/components/ActionForm';
import { requestCorrection, reviewDocument, submitReport } from '@/lib/actions/teacher';
import { REVIEWABLE } from '@/lib/constants';
export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: { id: string } }) {
  const u = await requireUser('TEACHER');
  if (!(await teacherCanSee(u.id, params.id))) notFound();
  const s = (await getStudent({ id: params.id }))!; const a = s.application!; const open = REVIEWABLE.includes(a.status);
  return (<><PageHeader title={s.user.fullName} sub={`${s.enrollmentNo} · Ref ${a.referenceNo ?? '—'}`}><StatusBadge status={a.status} /></PageHeader>
    <section className="card p-5 mb-6"><ProfileGrid s={s} /></section>
    <h2 className="font-semibold mb-2">Document review</h2>
    <div className="space-y-3">{a.documents.map((d) => { const v = d.versions[0]; return (
      <div key={d.id} className="card p-4"><div className="flex justify-between gap-2"><div><p className="font-medium">{d.type}</p>{v ? <p className="text-sm text-slate2">{v.originalFilename} · v{v.versionNumber} · <a className="underline" target="_blank" href={`/api/files/${v.id}`}>Preview</a> · <a className="underline" href={`/api/files/${v.id}?download=1`}>Download</a></p> : <p className="text-sm text-slate2">Not uploaded</p>}{d.versions.length > 1 && <p className="text-xs text-slate2">Earlier versions: {d.versions.slice(1).map((o) => <a key={o.id} className="underline mr-2" target="_blank" href={`/api/files/${o.id}`}>v{o.versionNumber} ({o.review?.status.toLowerCase().replace('_', ' ') ?? 'unreviewed'})</a>)}</p>}</div><StatusBadge status={d.status} /></div>
        {open && v && <ActionForm action={reviewDocument} submitLabel="Save decision" variant="secondary" className="mt-3 grid sm:grid-cols-[180px_1fr_auto] gap-2 items-end"><input type="hidden" name="documentId" value={d.id} />
          <div><label className="label">Decision</label><select name="status" defaultValue={d.status === 'PENDING' ? '' : d.status} required className="input"><option value="">Select…</option><option value="VERIFIED">Verified</option><option value="NEEDS_CORRECTION">Needs correction</option><option value="REJECTED">Rejected</option><option value="FLAGGED">Flag for admin</option></select></div>
          <div><label className="label">Remarks (required unless verified)</label><input name="remarks" defaultValue={v.review?.remarks ?? ''} className="input" /></div></ActionForm>}</div>); })}</div>
    {open && <div className="grid md:grid-cols-2 gap-4 mt-6">
      <div className="card p-5"><h3 className="font-semibold mb-2">Request correction</h3><p className="text-xs text-slate2 mb-3">Sends the documents marked “Needs correction” back to the student.</p><ActionForm action={requestCorrection} submitLabel="Send correction request" variant="danger"><input type="hidden" name="applicationId" value={a.id} /></ActionForm></div>
      <div className="card p-5"><h3 className="font-semibold mb-2">Submit verification report</h3><ActionForm action={submitReport} submitLabel="Submit report to admin" className="space-y-3" confirmText="Submit report to admin?"><input type="hidden" name="applicationId" value={a.id} /><textarea name="summary" required placeholder="Summary of your review" className="input" rows={3} /><select name="recommendation" required className="input"><option value="">Recommendation…</option><option value="RECOMMEND_APPROVAL">Recommend approval</option><option value="RECOMMEND_REJECTION">Recommend rejection</option><option value="NEEDS_ADMIN_ATTENTION">Needs admin attention</option></select></ActionForm></div></div>}
    <section className="card p-5 mt-6"><h3 className="font-semibold mb-3">History</h3><Timeline events={a.events} /></section></>);
}
