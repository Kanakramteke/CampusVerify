import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { Empty, PageHeader, StatusBadge } from '@/components/ui';
import { fmt } from '@/lib/utils';
import { human } from '@/lib/constants';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const u = await requireUser('TEACHER'); const t = await prisma.teacher.findUnique({ where: { userId: u.id } });
  const reports = t ? await prisma.teacherReport.findMany({ where: { teacherId: t.id }, orderBy: { submittedAt: 'desc' }, include: { application: { include: { student: { include: { user: true } } } } } }) : [];
  return (<><PageHeader title="Verification history" sub="Read-only record of reports you submitted" />{reports.length === 0 ? <Empty text="No completed reviews yet." /> : <div className="card overflow-x-auto"><table className="w-full"><thead><tr>{['Student', 'Submitted', 'Recommendation', 'Summary', 'Current status'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead><tbody>{reports.map((r) => <tr key={r.id}><td className="td"><b>{r.application.student.user.fullName}</b></td><td className="td">{fmt(r.submittedAt)}</td><td className="td">{human(r.recommendation)}</td><td className="td max-w-xs">{r.summary}</td><td className="td"><StatusBadge status={r.application.status} /></td></tr>)}</tbody></table></div>}</>);
}
