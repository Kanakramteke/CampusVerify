import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { reportRows } from '@/lib/reports';
export async function GET(req: Request) {
  const u = await getSession(); if (!u || u.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: u ? 403 : 401 });
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const rows = await reportRows(sp);
  const csv = ['Reference,Student,Enrollment,Department,Year,Session,Status,Submitted'].concat(rows.map((r) => [r.referenceNo ?? '', r.student.user.fullName, r.student.enrollmentNo, r.student.department.code, r.student.academicYear, r.student.session.name, r.status, r.submittedAt?.toISOString() ?? ''].map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))).join('\n');
  return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="kys-report.csv"' } });
}
