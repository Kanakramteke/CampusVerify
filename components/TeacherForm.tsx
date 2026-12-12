import { prisma } from '@/lib/db';
import { saveTeacher } from '@/lib/actions/admin';
import { ActionForm } from './ActionForm';
import { Field, Select } from './ui';
export async function TeacherForm({ t }: { t?: { id: string; employeeId: string; departmentId: string; designation: string; user: { fullName: string; email: string } } }) {
  const deps = await prisma.department.findMany({ where: { isActive: true } });
  return (<ActionForm action={saveTeacher} submitLabel={t ? 'Save changes' : 'Create teacher'} className="card p-6 grid sm:grid-cols-2 gap-4 max-w-3xl" resetOnSuccess={!t}>{t && <input type="hidden" name="id" value={t.id} />}
    <Field label="Full name" name="fullName" defaultValue={t?.user.fullName} /><Field label="Institutional email" name="email" type="email" defaultValue={t?.user.email} /><Field label="Employee ID" name="employeeId" defaultValue={t?.employeeId} /><Select label="Department" name="departmentId" defaultValue={t?.departmentId} options={deps.map((d) => ({ value: d.id, label: d.name }))} /><Field label="Designation" name="designation" defaultValue={t?.designation} />
    {!t && <p className="sm:col-span-2 text-xs text-slate2">A temporary password is generated and shown once after creation.</p>}</ActionForm>);
}
