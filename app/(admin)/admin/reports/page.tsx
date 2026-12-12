import { prisma } from '@/lib/db';
import { reportRows } from '@/lib/reports';
import { PageHeader, Stat } from '@/components/ui';
import { DeptChart } from '@/components/Charts';
import { differenceInHours } from 'date-fns';
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const [deps, sessions, rows] = await Promise.all([prisma.department.findMany(), prisma.academicSession.findMany(), reportRows(searchParams)]);
  const by = (f: (s: string) => boolean) => rows.filter((r) => f(r.status)).length;
  const data = deps.map((d) => { const r = rows.filter((x) => x.student.departmentId === d.id); return { name: d.code, Verified: r.filter((x) => x.status === 'VERIFIED').length, Rejected: r.filter((x) => x.status === 'REJECTED').length, Pending: r.filter((x) => !['VERIFIED', 'REJECTED', 'DRAFT'].includes(x.status)).length }; });
  const done = rows.filter((r) => r.status === 'VERIFIED' && r.submittedAt); const avg = done.length ? Math.round(done.reduce((a, r) => a + differenceInHours(r.updatedAt, r.submittedAt!), 0) / done.length) : 0;
  const qs = new URLSearchParams(Object.entries(searchParams).filter(([, v]) => v) as [string, string][]).toString();
  return (<><PageHeader title="Reports & analytics"><a className="btn btn-primary" href={`/api/reports?${qs}`}>Export CSV</a></PageHeader>
    <form className="card p-4 mb-6 grid sm:grid-cols-3 lg:grid-cols-6 gap-2 items-end">
      <div><label className="label">Session</label><select name="session" defaultValue={searchParams.session} className="input"><option value="">All</option>{sessions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
      <div><label className="label">Department</label><select name="dept" defaultValue={searchParams.dept} className="input"><option value="">All</option>{deps.map((d) => <option key={d.id} value={d.id}>{d.code}</option>)}</select></div>
      <div><label className="label">Year</label><select name="year" defaultValue={searchParams.year} className="input"><option value="">All</option>{[1, 2, 3, 4].map((y) => <option key={y}>{y}</option>)}</select></div>
      <div><label className="label">Status</label><select name="status" defaultValue={searchParams.status} className="input"><option value="">All</option>{['DRAFT', 'PENDING_TEACHER_REVIEW', 'UNDER_TEACHER_REVIEW', 'CORRECTION_REQUIRED', 'RESUBMITTED', 'PENDING_ADMIN_APPROVAL', 'VERIFIED', 'REJECTED'].map((s) => <option key={s}>{s}</option>)}</select></div>
      <div><label className="label">From</label><input type="date" name="from" defaultValue={searchParams.from} className="input" /></div><div><label className="label">To</label><input type="date" name="to" defaultValue={searchParams.to} className="input" /></div><button className="btn btn-secondary">Apply</button></form>
    <div className="grid sm:grid-cols-4 gap-4 mb-6"><Stat label="Applications" value={rows.length} /><Stat label="Verified" value={by((s) => s === 'VERIFIED')} /><Stat label="Pending" value={by((s) => !['VERIFIED', 'REJECTED', 'DRAFT'].includes(s))} /><Stat label="Avg. hours to verify" value={avg} /></div>
    <div className="card p-5"><h2 className="font-semibold mb-2">By department</h2><DeptChart data={data} /></div></>);
}
