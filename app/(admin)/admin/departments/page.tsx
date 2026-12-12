import { prisma } from '@/lib/db';
import { ActionForm } from '@/components/ActionForm';
import { saveDepartment, toggleDepartment } from '@/lib/actions/admin';
import { Field, PageHeader } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const deps = await prisma.department.findMany({ include: { courses: true, _count: { select: { students: true, teachers: true } } }, orderBy: { name: 'asc' } });
  return (<><PageHeader title="Departments" />
    <ActionForm action={saveDepartment} submitLabel="Add department" resetOnSuccess className="card p-5 grid sm:grid-cols-[1fr_160px_auto] gap-3 items-end mb-6"><Field label="Name" name="name" /><Field label="Code" name="code" /></ActionForm>
    <div className="card overflow-x-auto"><table className="w-full"><thead><tr>{['Department', 'Code', 'Courses', 'Students', 'Teachers', 'Active', ''].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead><tbody>{deps.map((d) => <tr key={d.id}><td className="td font-medium">{d.name}</td><td className="td">{d.code}</td><td className="td text-xs">{d.courses.map((c) => c.name).join(', ')}</td><td className="td">{d._count.students}</td><td className="td">{d._count.teachers}</td><td className="td">{d.isActive ? 'Yes' : 'No'}</td><td className="td"><ActionForm action={toggleDepartment} submitLabel={d.isActive ? 'Deactivate' : 'Activate'} variant="secondary"><input type="hidden" name="id" value={d.id} /></ActionForm></td></tr>)}</tbody></table></div></>);
}
