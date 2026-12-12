import Link from 'next/link';
import { prisma } from '@/lib/db';
import { ActionForm } from '@/components/ActionForm';
import { toggleTeacher } from '@/lib/actions/admin';
import { PageHeader } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const list = await prisma.teacher.findMany({ include: { user: true, department: true, mappings: { where: { isActive: true }, include: { session: true } } }, orderBy: { user: { fullName: 'asc' } } });
  return (<><PageHeader title="Teacher management"><Link href="/admin/teachers/new" className="btn btn-primary">Add teacher</Link></PageHeader>
    <div className="card overflow-x-auto"><table className="w-full"><thead><tr>{['Teacher', 'Employee ID', 'Department', 'Designation', 'Class teacher of', 'Active', ''].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead><tbody>{list.map((t) => <tr key={t.id}><td className="td"><b>{t.user.fullName}</b><div className="text-xs text-slate2">{t.user.email}</div></td><td className="td">{t.employeeId}</td><td className="td">{t.department.code}</td><td className="td">{t.designation}</td><td className="td text-xs">{t.mappings.map((m) => `Y${m.academicYear} ${m.session.name}`).join(', ') || '—'}</td><td className="td">{t.isActive ? 'Yes' : 'No'}</td><td className="td flex gap-2"><Link className="btn btn-secondary py-1" href={`/admin/teachers/${t.id}/edit`}>Edit</Link><ActionForm action={toggleTeacher} submitLabel={t.isActive ? 'Deactivate' : 'Activate'} variant="secondary"><input type="hidden" name="id" value={t.id} /></ActionForm></td></tr>)}</tbody></table></div></>);
}
