import { prisma } from '@/lib/db';
import { ActionForm } from '@/components/ActionForm';
import { manageId } from '@/lib/actions/admin';
import { Empty, PageHeader, StatusBadge } from '@/components/ui';
import { fmtDate } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.trim();
  const ids = await prisma.digitalId.findMany({ where: q ? { OR: [{ publicId: { contains: q, mode: 'insensitive' } }, { student: { user: { fullName: { contains: q, mode: 'insensitive' } } } }] } : {}, include: { student: { include: { user: true, department: true } } }, orderBy: { issuedAt: 'desc' } });
  return (<><PageHeader title="Digital ID management" /><form className="mb-4 flex gap-2"><input name="q" defaultValue={q} placeholder="Search by ID or student" className="input max-w-xs" /><button className="btn btn-secondary">Search</button></form>
    {ids.length === 0 ? <Empty text="No digital IDs issued." /> : <div className="space-y-3">{ids.map((i) => <div key={i.id} className="card p-4"><div className="flex flex-wrap justify-between gap-2"><div><b>{i.student.user.fullName}</b> <span className="text-sm text-slate2">· {i.publicId} · {i.student.department.code} · issued {fmtDate(i.issuedAt)}</span>{i.reason && <p className="text-xs text-slate2">Reason: {i.reason}</p>}</div><StatusBadge status={i.status} /></div>
      <ActionForm action={manageId} submitLabel="Apply" variant="secondary" className="mt-3 flex flex-wrap gap-2 items-center"><input type="hidden" name="id" value={i.id} /><select name="action" className="input max-w-[160px]" required><option value="">Action…</option><option value="SUSPEND">Suspend</option><option value="REVOKE">Revoke</option><option value="REACTIVATE">Reactivate</option><option value="REISSUE">Reissue (new QR)</option></select><input name="reason" required placeholder="Reason" className="input max-w-sm" /></ActionForm></div>)}</div>}</>);
}
