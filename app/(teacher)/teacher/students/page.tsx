import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { teacherScope } from '@/lib/scope';
import { Empty, PageHeader, StatusBadge } from '@/components/ui';
import { fmtDate } from '@/lib/utils';
export const dynamic = 'force-dynamic';
const F: Record<string, string[]> = { pending: ['PENDING_TEACHER_REVIEW'], review: ['UNDER_TEACHER_REVIEW'], correction: ['CORRECTION_REQUIRED'], resubmitted: ['RESUBMITTED'], completed: ['PENDING_ADMIN_APPROVAL', 'VERIFIED', 'REJECTED'] };
export default async function Page({ searchParams }: { searchParams: { q?: string; f?: string; sort?: string } }) {
  const u = await requireUser('TEACHER'); const sc = await teacherScope(u.id);
  if (!sc) return <Empty text="Teacher account inactive." />;
  const q = searchParams.q?.trim(); const f = searchParams.f;
  const students = await prisma.student.findMany({ where: { ...sc.studentWhere, ...(q ? { OR: [{ user: { fullName: { contains: q, mode: 'insensitive' } } }, { enrollmentNo: { contains: q, mode: 'insensitive' } }] } : {}), ...(f && F[f] ? { application: { status: { in: F[f] as never[] } } } : {}) }, include: { user: true, application: { include: { documents: true } } }, orderBy: searchParams.sort === 'date' ? { application: { submittedAt: 'desc' } } : { user: { fullName: 'asc' } } });
  return (<><PageHeader title="My students" sub="Every student registered in your department" />
    <form className="flex flex-wrap gap-2 mb-4"><input name="q" defaultValue={q} placeholder="Search name or enrollment" className="input max-w-xs" /><select name="f" defaultValue={f ?? ''} className="input max-w-[200px]"><option value="">All statuses</option>{Object.keys(F).map((k) => <option key={k} value={k}>{k}</option>)}</select><select name="sort" defaultValue={searchParams.sort ?? ''} className="input max-w-[160px]"><option value="">Sort: name</option><option value="date">Sort: submitted</option></select><button className="btn btn-secondary">Apply</button></form>
    {students.length === 0 ? <Empty text="No students match." /> : <div className="card overflow-x-auto"><table className="w-full"><thead><tr>{['Student', 'Reference', 'Year', 'Submitted', 'Status', 'Review', ''].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead><tbody>{students.map((s) => { const a = s.application; const d = a?.documents ?? []; return (<tr key={s.id}><td className="td"><b>{s.user.fullName}</b><div className="text-xs text-slate2">{s.enrollmentNo}</div></td><td className="td">{a?.referenceNo ?? '—'}</td><td className="td">{s.academicYear}</td><td className="td">{fmtDate(a?.submittedAt)}</td><td className="td"><StatusBadge status={a?.status} /></td><td className="td">{d.filter((x) => x.status !== 'PENDING').length}/{d.length}</td><td className="td">{a && a.status !== 'DRAFT' && <Link className="btn btn-secondary py-1" href={`/teacher/students/${s.id}/verification`}>Open</Link>}</td></tr>); })}</tbody></table></div>}</>);
}
