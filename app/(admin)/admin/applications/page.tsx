import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getStudent } from '@/components/panels';
import { AdminApplication } from '@/components/AdminApplication';
import { Empty, PageHeader, StatusBadge } from '@/components/ui';
import { fmtDate } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: { id?: string } }) {
  const list = await prisma.application.findMany({ where: { status: { not: 'DRAFT' } }, include: { student: { include: { user: true, department: true } }, reports: { orderBy: { submittedAt: 'desc' }, take: 1 } }, orderBy: { updatedAt: 'asc' } });
  const sel = searchParams.id ? await prisma.application.findUnique({ where: { id: searchParams.id }, select: { studentId: true } }) : null;
  const s = sel ? await getStudent({ id: sel.studentId }) : null;
  return (<><PageHeader title="Verification applications" sub="All submitted applications (final decision available once the teacher report is in)" />
    {list.length === 0 ? <Empty text="No applications have been submitted yet." /> : <div className="card overflow-x-auto mb-6"><table className="w-full"><thead><tr>{['Student', 'Cohort', 'Status', 'Teacher recommendation', 'Updated', ''].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead><tbody>{list.map((a) => <tr key={a.id} className={a.id === searchParams.id ? 'bg-soft' : ''}><td className="td"><b>{a.student.user.fullName}</b></td><td className="td">{a.student.department.code} · Y{a.student.academicYear}</td><td className="td"><StatusBadge status={a.status} /></td><td className="td">{a.reports[0]?.recommendation.replaceAll('_', ' ').toLowerCase() ?? '—'}</td><td className="td">{fmtDate(a.updatedAt)}</td><td className="td"><Link className="btn btn-secondary py-1" href={`/admin/applications?id=${a.id}`}>Review</Link></td></tr>)}</tbody></table></div>}
    {s && <><h2 className="text-lg font-semibold mb-3 flex gap-3 items-center">{s.user.fullName} <StatusBadge status={s.application?.status} /></h2><AdminApplication s={s} /></>}</>);
}
