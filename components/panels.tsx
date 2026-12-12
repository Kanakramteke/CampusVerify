import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { fmt, fmtDate } from '@/lib/utils';
import { human, ordinal } from '@/lib/constants';
import { StatusBadge } from './ui';
export const nav = {
  student: [{ href: '/student/dashboard', label: 'Dashboard', icon: 'dash' }, { href: '/student/registration', label: 'Student Registration', icon: 'reg' }, { href: '/student/profile', label: 'My Profile', icon: 'user' }, { href: '/student/documents', label: 'Documents', icon: 'file' }, { href: '/student/status', label: 'Track Status', icon: 'activity' }, { href: '/student/application', label: 'Application Details', icon: 'list' }, { href: '/student/digital-id', label: 'Digital ID', icon: 'id' }, { href: '/student/notifications', label: 'Notifications', icon: 'bell' }],
  teacher: [{ href: '/teacher/dashboard', label: 'Dashboard', icon: 'dash' }, { href: '/teacher/students', label: 'My Students', icon: 'users' }, { href: '/teacher/history', label: 'History', icon: 'history' }, { href: '/teacher/notifications', label: 'Notifications', icon: 'bell' }],
  admin: [{ href: '/admin/dashboard', label: 'Dashboard', icon: 'dash' }, { href: '/admin/applications', label: 'Applications', icon: 'shield' }, { href: '/admin/students', label: 'Students', icon: 'users' }, { href: '/admin/teachers', label: 'Teachers', icon: 'user' }, { href: '/admin/departments', label: 'Departments', icon: 'building' }, { href: '/admin/class-teachers', label: 'Class Teachers', icon: 'network' }, { href: '/admin/digital-ids', label: 'Digital IDs', icon: 'id' }, { href: '/admin/reports', label: 'Reports', icon: 'chart' }],
};
export const studentInclude = { user: true, department: true, course: true, session: true, digitalId: true, application: { include: { documents: { orderBy: { type: 'asc' as const }, include: { versions: { orderBy: { versionNumber: 'desc' as const }, include: { review: true } } } }, events: { orderBy: { createdAt: 'desc' as const } }, reports: { orderBy: { submittedAt: 'desc' as const }, include: { teacher: { include: { user: true } } } }, decisions: { orderBy: { decidedAt: 'desc' as const } } } } };
export type FullStudent = NonNullable<Awaited<ReturnType<typeof getStudent>>>;
export const getStudent = (where: { id?: string; userId?: string }) => prisma.student.findFirst({ where, include: studentInclude });

/** Students who have not completed the detailed registration are sent to it. */
export async function requireStudent(userId: string) { const s = await getStudent({ userId }); if (!s || !s.application) redirect('/student/registration'); return s; }

export function ProfileGrid({ s }: { s: FullStudent }) {
  const rows: [string, string][] = [['Name', s.user.fullName], ['Email', s.user.email], ['Enrollment no.', s.enrollmentNo], ['College', s.college], ['Department', s.department.name], ['Course', s.course.name], ['Year / Semester', `${ordinal(s.academicYear)} year / Sem ${s.semester}`], ['Session', s.session.name], ['Date of birth', fmtDate(s.dob)], ['Gender', s.gender ?? '—'], ['Phone', s.phone ?? '—'], ['Address', [s.addressLine, s.city, s.state, s.pincode].filter(Boolean).join(', ') || '—'], ['Guardian', `${s.guardianName ?? '—'} (${s.guardianRelation ?? '—'}) ${s.guardianPhone ?? ''}`]];
  return (<dl className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">{rows.map(([k, v]) => (<div key={k}><dt className="text-xs text-slate2">{k}</dt><dd className="font-medium">{v}</dd></div>))}</dl>);
}
export function DocTable({ docs }: { docs: FullStudent['application'] extends infer A ? NonNullable<A>['documents'] : never }) {
  return (
    <div className="card overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Document</th><th className="th">File</th><th className="th">Status</th><th className="th">Remarks</th></tr></thead><tbody>
      {docs.map((d) => { const v = d.versions[0]; return (
        <tr key={d.id}><td className="td font-medium">{d.type}{d.required && <span className="text-slate2"> *</span>}</td>
          <td className="td">{v ? <><a className="underline" target="_blank" href={`/api/files/${v.id}`}>{v.originalFilename}</a><div className="text-xs text-slate2">v{v.versionNumber} · {fmt(v.createdAt)}</div>{d.versions.length > 1 && <div className="text-xs text-slate2">Earlier: {d.versions.slice(1).map((o) => <a key={o.id} target="_blank" className="underline mr-2" href={`/api/files/${o.id}`}>v{o.versionNumber}</a>)}</div>}</> : <span className="text-slate2">Not uploaded</span>}</td>
          <td className="td"><StatusBadge status={d.status} /></td><td className="td text-slate2">{v?.review?.remarks || '—'}</td></tr>); })}
    </tbody></table></div>
  );
}
export function Timeline({ events }: { events: { id: string; createdAt: Date; message: string; actorRole: string | null; toStatus: string | null }[] }) {
  if (!events.length) return <p className="text-sm text-slate2">No activity yet.</p>;
  return (<ol className="border-l-2 border-mute ml-2 space-y-4">{events.map((e) => (<li key={e.id} className="pl-4 relative"><span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full bg-slate2" /><p className="text-sm">{e.message}</p><p className="text-xs text-slate2">{fmt(e.createdAt)} · {human(e.actorRole)}{e.toStatus ? ` · ${human(e.toStatus)}` : ''}</p></li>))}</ol>);
}
export function Stepper({ status }: { status: string }) {
  const stage = status === 'DRAFT' ? 0 : ['PENDING_TEACHER_REVIEW', 'UNDER_TEACHER_REVIEW', 'CORRECTION_REQUIRED', 'RESUBMITTED'].includes(status) ? 1 : status === 'PENDING_ADMIN_APPROVAL' ? 2 : status === 'VERIFIED' ? 4 : 3;
  const steps = ['Application submitted', 'Class teacher review', 'Admin approval', 'Digital ID issued'];
  return (<ol className="grid sm:grid-cols-4 gap-3">{steps.map((s, i) => { const done = stage > i || (status === 'VERIFIED'); const cur = stage === i + 1 || (stage === 0 && i === 0) ; return (<li key={s} className={`rounded-md border p-3 text-sm ${done ? 'bg-ink text-white border-ink' : cur ? 'border-slate2 bg-white font-semibold' : 'border-mute bg-soft text-slate2'}`}><span className="text-xs block opacity-70">Step {i + 1}</span>{s}</li>); })}</ol>);
}
export async function NotificationList({ userId }: { userId: string }) {
  const { markRead } = await import('@/lib/actions/common');
  const { ActionForm } = await import('./ActionForm'); const Link = (await import('next/link')).default;
  const list = await prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 100 });
  return (<div className="space-y-3"><ActionForm action={markRead} submitLabel="Mark all as read" variant="secondary" />{list.length === 0 && <div className="card p-8 text-center text-sm text-slate2">No notifications yet.</div>}
    {list.map((n) => (<div key={n.id} className={`card p-4 flex justify-between gap-4 ${n.readAt ? '' : 'border-l-4 border-l-ink'}`}><div><Link href={n.link} className="font-medium hover:underline">{n.title}</Link><p className="text-sm text-slate2">{n.message}</p><p className="text-xs text-slate2 mt-1">{fmt(n.createdAt)}</p></div>{!n.readAt && <ActionForm action={markRead} submitLabel="Mark read" variant="secondary"><input type="hidden" name="id" value={n.id} /></ActionForm>}</div>))}</div>);
}
