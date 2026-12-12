import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { requireStudent } from '@/components/panels';
import { updateProfile } from '@/lib/actions/student';
import { ActionForm } from '@/components/ActionForm';
import { Field, PageHeader, Select, StatusBadge } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function Page() {
  const u = await requireUser('STUDENT'); const s = (await requireStudent(u.id)); const [deps, courses] = await Promise.all([prisma.department.findMany({ where: { isActive: true } }), prisma.course.findMany({ include: { department: true } })]);
  const locked = ['PENDING_TEACHER_REVIEW', 'UNDER_TEACHER_REVIEW', 'PENDING_ADMIN_APPROVAL', 'RESUBMITTED'].includes(s.application!.status);
  return (<><PageHeader title="My profile" sub={`${s.department.name} · Year ${s.academicYear} · ${s.session.name}`}><StatusBadge status={s.application!.status} /></PageHeader>
    {locked && <p className="card p-3 text-sm mb-4">Identity and academic fields are locked while your application is under review.</p>}
    <ActionForm action={updateProfile} submitLabel="Save changes" className="space-y-5">
      <section className="card p-6 grid sm:grid-cols-2 gap-4"><h2 className="sm:col-span-2 font-semibold">Personal & academic</h2><Field label="Full name" name="fullName" defaultValue={u.fullName} readOnly={locked} /><Field label="Enrollment number" name="enrollmentNo" defaultValue={s.enrollmentNo} readOnly={locked} />
        <Select label="Department" name="departmentId" defaultValue={s.departmentId} options={deps.map((d) => ({ value: d.id, label: d.name }))} /><Select label="Course" name="courseId" defaultValue={s.courseId} options={courses.map((c) => ({ value: c.id, label: `${c.name} (${c.department.code})` }))} />
        <Select label="Academic year" name="academicYear" defaultValue={s.academicYear} options={[1, 2, 3, 4].map((y) => ({ value: y, label: `Year ${y}` }))} /><Select label="Semester" name="semester" defaultValue={s.semester} options={[1, 2, 3, 4, 5, 6, 7, 8].map((y) => ({ value: y, label: `Semester ${y}` }))} /></section>
      <section className="card p-6 grid sm:grid-cols-2 gap-4"><h2 className="sm:col-span-2 font-semibold">Contact</h2><Field label="Phone" name="phone" defaultValue={s.phone} /><Field label="Address" name="addressLine" defaultValue={s.addressLine} /><Field label="City" name="city" defaultValue={s.city} /><Field label="State" name="state" defaultValue={s.state} /><Field label="Pincode" name="pincode" defaultValue={s.pincode} /></section>
      <section className="card p-6 grid sm:grid-cols-2 gap-4"><h2 className="sm:col-span-2 font-semibold">Guardian</h2><Field label="Name" name="guardianName" defaultValue={s.guardianName} /><Field label="Relation" name="guardianRelation" defaultValue={s.guardianRelation} /><Field label="Phone" name="guardianPhone" defaultValue={s.guardianPhone} /></section>
      {s.application!.status === 'VERIFIED' && <label className="flex gap-2 text-sm card p-4"><input type="checkbox" name="confirmCritical" value="yes" /> I understand that changing name, enrollment, department, course or year will suspend my verified status until re-verification.</label>}
    </ActionForm></>);
}
