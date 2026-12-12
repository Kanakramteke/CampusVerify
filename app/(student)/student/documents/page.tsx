import { requireUser } from '@/lib/auth';
import { requireStudent } from '@/components/panels';
import { uploadDocument, submitApplication } from '@/lib/actions/student';
import { ActionForm } from '@/components/ActionForm';
import { PageHeader, StatusBadge, Trust } from '@/components/ui';
import { fmt } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const u = await requireUser('STUDENT'); const s = (await requireStudent(u.id)); const a = s.application!;
  const canSubmit = a.status === 'DRAFT' || a.status === 'CORRECTION_REQUIRED';
  return (<><PageHeader title="Documents" sub="PDF, JPG or PNG · max 5 MB each"><StatusBadge status={a.status} /></PageHeader><Trust />
    <div className="space-y-3 mt-4">{a.documents.map((d) => { const v = d.versions[0]; const rv = v?.review; const editable = a.status === 'DRAFT' || (a.status === 'CORRECTION_REQUIRED' && ['NEEDS_CORRECTION', 'REJECTED', 'FLAGGED'].includes(d.status));
      return (<div key={d.id} className="card p-4"><div className="flex flex-wrap justify-between gap-2"><div><p className="font-medium">{d.type} <span className="text-xs text-slate2">{d.required ? 'Required' : 'Optional'}</span></p>
        {v ? <p className="text-sm text-slate2">{v.originalFilename} · v{v.versionNumber} · {fmt(v.createdAt)}</p> : <p className="text-sm text-slate2">Not uploaded yet</p>}</div><div className="flex items-center gap-2">{v && <a className="btn btn-secondary py-1" target="_blank" rel="noreferrer" href={`/api/files/${v.id}`}>Preview</a>}<StatusBadge status={v ? d.status : 'PENDING'} /></div></div>
        {rv?.remarks && ['NEEDS_CORRECTION', 'REJECTED', 'FLAGGED'].includes(d.status) && <p className="mt-2 text-sm border-l-4 border-ink bg-soft p-2"><b>Teacher remark:</b> {rv.remarks}</p>}
        {editable && <ActionForm action={uploadDocument} submitLabel={v ? 'Replace file' : 'Upload'} variant="primary" className="mt-3 flex flex-wrap gap-2 items-center"><input type="hidden" name="documentId" value={d.id} /><input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png" required className="text-sm" /></ActionForm>}</div>); })}</div>
    {canSubmit && <div className="card p-5 mt-6 flex justify-between items-center gap-3"><p className="text-sm">{a.status === 'DRAFT' ? 'When all documents are uploaded and your profile is complete, submit for class teacher review.' : 'After replacing the requested documents, resubmit for review.'}</p><ActionForm action={submitApplication} submitLabel={a.status === 'DRAFT' ? 'Submit application' : 'Resubmit for review'} confirmText="Submit now?" /></div>}</>);
}
