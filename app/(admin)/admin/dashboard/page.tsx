import Link from 'next/link';
import { prisma } from '@/lib/db';
import { PageHeader, Stat, StatusBadge } from '@/components/ui';
import { DeptChart } from '@/components/Charts';
import { fmtDate } from '@/lib/utils';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const [students, teachers, pendT, pendA, ver, rej, deps, pending] = await Promise.all([prisma.student.count(), prisma.teacher.count({ where: { isActive: true } }), prisma.application.count({ where: { status: { in: ['PENDING_TEACHER_REVIEW', 'UNDER_TEACHER_REVIEW', 'RESUBMITTED'] } } }), prisma.application.count({ where: { status: 'PENDING_ADMIN_APPROVAL' } }), prisma.application.count({ where: { status: 'VERIFIED' } }), prisma.application.count({ where: { status: 'REJECTED' } }), prisma.department.findMany({ include: { students: { include: { application: true } } } }), prisma.application.findMany({ where: { status: 'PENDING_ADMIN_APPROVAL' }, include: { student: { include: { user: true, department: true } } }, orderBy: { updatedAt: 'asc' }, take: 8 })]);
  const data = deps.map((d) => ({ name: d.code, Verified: d.students.filter((s) => s.application?.status === 'VERIFIED').length, Rejected: d.students.filter((s) => s.application?.status === 'REJECTED').length, Pending: d.students.filter((s) => s.application && !['VERIFIED', 'REJECTED', 'DRAFT'].includes(s.application.status)).length }));
  return (<><PageHeader title="Admin dashboard" />
    <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-6"><Stat label="Students" value={students} href="/admin/students" /><Stat label="Teachers" value={teachers} href="/admin/teachers" /><Stat label="Teacher review" value={pendT} /><Stat label="Awaiting admin" value={pendA} href="/admin/applications" /><Stat label="Verified" value={ver} /><Stat label="Rejected" value={rej} /></div>
    <div className="grid lg:grid-cols-2 gap-6"><div className="card p-5"><h2 className="font-semibold mb-2">By department</h2><DeptChart data={data} /></div>
      <div className="card p-5"><h2 className="font-semibold mb-3">Pending admin decisions</h2>{pending.length === 0 ? <p className="text-sm text-slate2">Nothing waiting.</p> : <ul className="space-y-2 text-sm">{pending.map((a) => <li key={a.id} className="flex justify-between"><Link className="underline" href={`/admin/applications?id=${a.id}`}>{a.student.user.fullName} · {a.student.department.code} Y{a.student.academicYear}</Link><span className="text-slate2">{fmtDate(a.updatedAt)}</span></li>)}</ul>}</div></div></>);
}
