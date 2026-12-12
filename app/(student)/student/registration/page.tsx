import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { RegisterWizard } from '@/components/RegisterWizard';
import { PageHeader } from '@/components/ui';
import { ensureDepartments } from '@/lib/departments';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const u = await requireUser('STUDENT');
  const existing = await prisma.student.findUnique({ where: { userId: u.id } });
  if (existing) return (<><PageHeader title="Student Registration" /><div className="card p-8 text-center"><p className="font-medium">Your registration details are saved.</p><p className="text-sm text-slate2 mt-1">Upload or replace documents, edit details, or track your verification below.</p><div className="mt-4 flex flex-wrap gap-2 justify-center"><Link href="/student/documents" className="btn btn-primary">My Documents</Link><Link href="/student/profile" className="btn btn-secondary">My Profile</Link><Link href="/student/status" className="btn btn-secondary">Track Status</Link></div></div></>);
  await ensureDepartments();
  const [deps, courses, sessions, me] = await Promise.all([prisma.department.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }), prisma.course.findMany({ where: { isActive: true }, include: { department: true } }), prisma.academicSession.findMany({ where: { isActive: true } }), prisma.user.findUniqueOrThrow({ where: { id: u.id } })]);
  return <RegisterWizard fullName={me.fullName} email={me.email} deps={deps.map((d) => ({ value: d.id, label: d.name }))} courses={courses.map((c) => ({ value: c.id, label: `${c.name} (${c.department.code})` }))} sessions={sessions.map((s) => ({ value: s.id, label: s.name }))} />;
}
