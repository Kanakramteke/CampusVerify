import { requireUser } from '@/lib/auth';
import { Shell } from '@/components/Shell';
import { nav } from '@/components/panels';
import { teacherScope } from '@/lib/scope';
import { ordinal } from '@/lib/constants';
export default async function L({ children }: { children: React.ReactNode }) {
  const u = await requireUser('TEACHER'); const sc = await teacherScope(u.id);
  const label = sc?.teacher.mappings.length ? sc.teacher.mappings.map((m) => `${m.department.code} · ${ordinal(m.academicYear)} year · ${m.session.name}`).join(' | ') : sc ? sc.teacher.department.name : 'Teacher';
  return <Shell user={u} items={nav.teacher} cohort={label}>{children}</Shell>;
}
