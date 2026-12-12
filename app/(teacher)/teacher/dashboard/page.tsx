import Link from 'next/link';
import { ArrowRight, CheckCircle2, ClipboardList, Clock, FileWarning, Search, Users, Bell } from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { teacherScope } from '@/lib/scope';
import { PageHeader, StatusBadge } from '@/components/ui';
import { ActivityBars, StatusDonut } from '@/components/TeacherCharts';
import { fmtDate } from '@/lib/utils';
import { ordinal } from '@/lib/constants';
export const dynamic = 'force-dynamic';

const C = { pending: '#D97706', review: '#2563EB', correction: '#EA580C', done: '#16A34A' };
const weekStart = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };

async function safe<T>(p: Promise<T>): Promise<T | null> { try { return await p; } catch { return null; } }

export default async function Page() {
  const u = await requireUser('TEACHER'); const sc = await teacherScope(u.id);
  if (!sc) return (<><PageHeader title="Teacher dashboard" /><div className="card p-8 text-sm text-slate2">You are not currently the class teacher for any department/year/session. Ask the admin to map you in Class Teacher Management.</div></>);
  const cnt = (status: string[]) => prisma.application.count({ where: { ...sc.appWhere, status: { in: status as never[] } } });
  const since = new Date(); since.setDate(since.getDate() - 7 * 8); const from = weekStart(since);
  const [total, pending, review, corr, done, submitted, reports, recent, notices] = await Promise.all([
    safe(prisma.student.count({ where: sc.studentWhere })),
    safe(cnt(['PENDING_TEACHER_REVIEW', 'RESUBMITTED'])),
    safe(cnt(['UNDER_TEACHER_REVIEW'])),
    safe(cnt(['CORRECTION_REQUIRED'])),
    safe(cnt(['PENDING_ADMIN_APPROVAL', 'VERIFIED', 'REJECTED'])),
    safe(prisma.application.findMany({ where: { ...sc.appWhere, submittedAt: { gte: from } }, select: { submittedAt: true } })),
    safe(prisma.teacherReport.findMany({ where: { teacherId: sc.teacher.id, application: sc.appWhere, submittedAt: { gte: from } }, select: { submittedAt: true } })),
    safe(prisma.application.findMany({ where: sc.appWhere, orderBy: { updatedAt: 'desc' }, take: 6, select: { id: true, status: true, updatedAt: true, student: { select: { id: true, enrollmentNo: true, user: { select: { fullName: true } } } } } })),
    safe(prisma.notification.findMany({ where: { userId: u.id }, orderBy: { createdAt: 'desc' }, take: 3 })),
  ]);
  const core = [total, pending, review, corr, done];
  const failed = core.some((x) => x === null);
  const [t, p, r, c, d] = core.map((x) => x ?? 0);
  const statusTotal = p + r + c + d;

  // weekly buckets (real timestamps only)
  const weeks: { key: number; week: string; Submitted: number; Reviewed: number }[] = [];
  const base = weekStart(new Date());
  for (let i = 7; i >= 0; i--) { const w = new Date(base); w.setDate(w.getDate() - 7 * i); weeks.push({ key: w.getTime(), week: w.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), Submitted: 0, Reviewed: 0 }); }
  const bump = (dt: Date | null, k: 'Submitted' | 'Reviewed') => { if (!dt) return; const ws = weekStart(dt).getTime(); const b = weeks.find((x) => x.key === ws); if (b) b[k]++; };
  (submitted ?? []).forEach((x) => bump(x.submittedAt, 'Submitted'));
  (reports ?? []).forEach((x) => bump(x.submittedAt, 'Reviewed'));
  const activityTotal = weeks.reduce((s, w) => s + w.Submitted + w.Reviewed, 0);
  const activeWeeks = weeks.filter((w) => w.Submitted + w.Reviewed > 0).length;
  const trendOk = submitted !== null && reports !== null && activityTotal >= 3 && activeWeeks >= 2;

  const cohort = sc.teacher.mappings.length ? sc.teacher.mappings.map((m) => `${m.department.name} · ${ordinal(m.academicYear)} year · ${m.session.name}`).join(' | ') : sc.teacher.department.name;
  const kpis = [
    { label: 'Students in department', value: t, href: '/teacher/students', icon: Users, color: '#455A64' },
    { label: 'Pending review', value: p, href: '/teacher/students?f=pending', icon: Clock, color: C.pending },
    { label: 'In review', value: r, href: '/teacher/students?f=review', icon: Search, color: C.review },
    { label: 'Correction requested', value: c, href: '/teacher/students?f=correction', icon: FileWarning, color: C.correction },
    { label: 'Reviewed', value: d, href: '/teacher/history', icon: CheckCircle2, color: C.done },
  ];
  const workflow = [
    { label: 'Submitted', n: statusTotal, href: '/teacher/students' },
    { label: 'Pending review', n: p, href: '/teacher/students?f=pending' },
    { label: 'In review', n: r, href: '/teacher/students?f=review' },
    { label: 'Correction requested', n: c, href: '/teacher/students?f=correction' },
    { label: 'Reviewed', n: d, href: '/teacher/students?f=completed' },
  ];

  return (<>
    <PageHeader title="Teacher dashboard" sub={`${sc.teacher.designation} · ${cohort}`} />
    <p className="-mt-3 mb-5 text-sm text-slate2">Welcome back, <b className="text-ink">{u.fullName}</b></p>
    {failed && <div role="alert" className="mb-4 rounded-md border border-ink border-dashed bg-white p-3 text-sm">Some dashboard figures could not be loaded. Values shown as “—” are unavailable; refresh to try again.</div>}

    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
      {kpis.map((k, i) => { const Icon = k.icon; const v = core[i]; return (
        <Link key={k.label} href={k.href} className="card p-3 flex items-center gap-3 hover:bg-soft transition">
          <span className="rounded-md p-2" style={{ background: `${k.color}1A`, color: k.color }}><Icon size={18} /></span>
          <span><span className="block text-[11px] uppercase tracking-wide text-slate2 leading-tight">{k.label}</span><span className="block text-2xl font-semibold leading-tight">{v === null ? '—' : v}</span></span>
        </Link>); })}
    </div>

    <div className="grid lg:grid-cols-2 gap-4 mb-4 items-stretch">
      <section className="card p-5 min-h-[360px] flex flex-col" aria-labelledby="st-h">
        <h2 id="st-h" className="font-semibold">Verification status</h2>
        <p className="text-xs text-slate2 mb-3">Applications (one per student) submitted by your department’s students</p>
        {failed ? <p className="flex-1 flex items-center justify-center text-sm text-slate2 text-center">Status data is currently unavailable.</p>
          : statusTotal === 0 ? <p className="flex-1 flex items-center justify-center text-sm text-slate2 text-center">No submitted applications yet. Status breakdown will appear here once students submit.</p>
          : <div className="flex-1 flex items-center"><StatusDonut total={statusTotal} data={[{ name: 'Pending review', value: p, color: C.pending }, { name: 'In review', value: r, color: C.review }, { name: 'Correction requested', value: c, color: C.correction }, { name: 'Reviewed', value: d, color: C.done }]} /></div>}
      </section>

      <section className="card p-5 min-h-[360px] flex flex-col" aria-labelledby="tr-h">
        <h2 id="tr-h" className="font-semibold">Verification activity</h2>
        <p className="text-xs text-slate2 mb-3">Weekly, last 8 weeks</p>
        <div className="flex-1 flex items-center">
          {trendOk ? <ActivityBars data={weeks.map(({ week, Submitted, Reviewed }) => ({ week, Submitted, Reviewed }))} />
            : <div className="h-60 w-full flex items-center justify-center text-center text-sm text-slate2 border border-dashed border-mute rounded-md px-6">{submitted === null || reports === null ? 'Activity data is currently unavailable.' : 'Verification activity will appear here as records are processed.'}</div>}
        </div>
      </section>
    </div>

    <section className="card p-5 mb-4 min-w-0" aria-labelledby="ra-h">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3"><h2 id="ra-h" className="font-semibold">Recent student activity</h2><Link href="/teacher/students" className="text-sm text-slate2 hover:underline inline-flex items-center gap-1">View all students <ArrowRight size={14} /></Link></div>
      {recent === null ? <p className="text-sm text-slate2 py-6 text-center">Recent activity is currently unavailable.</p>
        : recent.length === 0 ? <p className="text-sm text-slate2 py-6 text-center">No student activity yet.</p>
        : <div className="overflow-x-auto"><table className="w-full"><thead><tr>{['Student', 'Last updated', 'Status', ''].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead><tbody>{recent.map((a) => (
          <tr key={a.id}><td className="td"><b>{a.student.user.fullName}</b><div className="text-xs text-slate2">{a.student.enrollmentNo}</div></td><td className="td">{fmtDate(a.updatedAt)}</td><td className="td"><StatusBadge status={a.status} /></td><td className="td"><Link className="btn btn-secondary py-1" href={`/teacher/students/${a.student.id}/verification`}>Open</Link></td></tr>))}</tbody></table></div>}
    </section>

    <div className="grid lg:grid-cols-3 gap-4 items-stretch">
      <section className="card p-5 flex flex-col lg:col-span-2" aria-labelledby="wf-h">
        <h2 id="wf-h" className="font-semibold mb-3">Verification workflow</h2>
        <ol className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {workflow.map((w, i) => (<li key={w.label}><Link href={w.href} className="block rounded-md border border-mute/60 p-3 hover:bg-soft h-full"><span className="text-[11px] text-slate2">Step {i + 1}</span><span className="block text-sm font-medium leading-tight">{w.label}</span><span className="block text-xl font-semibold mt-1">{failed ? '—' : w.n}</span></Link></li>))}
        </ol>
        <div className="flex flex-wrap gap-2 mt-auto pt-4">
          <Link href="/teacher/students?f=pending" className="btn btn-primary"><ClipboardList size={16} /> Review pending students</Link>
          <Link href="/teacher/students?f=correction" className="btn btn-secondary">View correction requests</Link>
          <Link href="/teacher/history" className="btn btn-secondary">Verification history</Link>
        </div>
      </section>

      <section className="card p-5" aria-labelledby="nt-h">
        <div className="flex items-center justify-between mb-3"><h2 id="nt-h" className="font-semibold flex items-center gap-2"><Bell size={16} /> Notices</h2><Link href="/teacher/notifications" className="text-sm text-slate2 hover:underline">All</Link></div>
        {notices === null ? <p className="text-sm text-slate2">Notices are currently unavailable.</p>
          : notices.length === 0 ? <p className="text-sm text-slate2">No notifications yet.</p>
          : <ul className="space-y-3">{notices.map((n) => (<li key={n.id} className={n.readAt ? '' : 'border-l-4 border-l-ink pl-2'}><Link href={n.link} className="text-sm font-medium hover:underline">{n.title}</Link><p className="text-xs text-slate2 line-clamp-2">{n.message}</p><p className="text-[11px] text-slate2">{fmtDate(n.createdAt)}</p></li>))}</ul>}
      </section>
    </div>
  </>);
}
