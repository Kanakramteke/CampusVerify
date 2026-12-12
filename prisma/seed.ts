import { PrismaClient, AppStatus, DocStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID, createHash } from 'crypto';
import { qrToken, sha256 } from '../lib/tokens';
import { DEPARTMENTS } from '../lib/departments';
const prisma = new PrismaClient();
const DOCS = ['Passport-size photograph', 'College admission letter / ID', 'Previous marksheet', 'Address proof'];
const PW = 'Demo@12345';
async function demoFile(label: string) {
  const dir = path.resolve(process.env.STORAGE_DIR || './storage/private'); await fs.mkdir(dir, { recursive: true });
  const body = `BT /F1 18 Tf 50 700 Td (DEMO DOCUMENT - ${label}) Tj ET`;
  const pdf = `%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length ${body.length}>>stream\n${body}\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF`;
  const key = `${randomUUID()}.pdf`; await fs.writeFile(path.join(dir, key), pdf);
  return { key, size: pdf.length, sum: createHash('sha256').update(pdf).digest('hex') };
}
async function main() {
  console.log('Seeding KYS demo data…');
  const hash = await bcrypt.hash(PW, 10);
  const session = await prisma.academicSession.upsert({ where: { name: '2026-27' }, update: {}, create: { name: '2026-27', startDate: new Date('2026-07-01'), endDate: new Date('2027-06-30') } });
  const adminU = await prisma.user.upsert({ where: { email: 'admin@kys.demo' }, update: {}, create: { fullName: 'Demo Admin', email: 'admin@kys.demo', collegeId: 'admin01', passwordHash: hash, role: 'ADMIN', emailVerifiedAt: new Date() } });
  await prisma.admin.upsert({ where: { userId: adminU.id }, update: {}, create: { userId: adminU.id } });
  const depDefs = DEPARTMENTS;
  const deps: Record<string, { id: string; courseId: string }> = {};
  for (const [name, code] of depDefs) {
    const d = await prisma.department.upsert({ where: { code }, update: { name }, create: { name, code } });
    let c = await prisma.course.findFirst({ where: { departmentId: d.id } }); if (!c) c = await prisma.course.create({ data: { departmentId: d.id, name: `B.Tech ${code}` } });
    deps[code] = { id: d.id, courseId: c.id };
  }
  const teachers: Record<string, string> = {};
  for (const code of Object.keys(deps)) {
    for (let y = 1; y <= 4; y++) {
      const email = `teacher.${code.toLowerCase()}${y}@kys.demo`;
      const u = await prisma.user.upsert({ where: { email }, update: {}, create: { fullName: `Class Teacher ${code} Y${y}`, email, collegeId: `emp-${code.toLowerCase()}${y}`, passwordHash: hash, role: 'TEACHER', emailVerifiedAt: new Date() } });
      const t = await prisma.teacher.upsert({ where: { userId: u.id }, update: {}, create: { userId: u.id, employeeId: `EMP-${code}-${y}`, departmentId: deps[code].id, designation: 'Assistant Professor' } });
      teachers[`${code}${y}`] = t.id;
      const exists = await prisma.classTeacherMapping.findFirst({ where: { departmentId: deps[code].id, academicYear: y, sessionId: session.id, isActive: true } });
      if (!exists) await prisma.classTeacherMapping.create({ data: { teacherId: t.id, departmentId: deps[code].id, academicYear: y, sessionId: session.id, createdByUserId: adminU.id } });
    }
    for (let k = 1; k <= 1; k++) { // ordinary teacher without a class mapping
      const email = `faculty.${code.toLowerCase()}@kys.demo`;
      const u = await prisma.user.upsert({ where: { email }, update: {}, create: { fullName: `Faculty ${code}`, email, collegeId: `fac-${code.toLowerCase()}`, passwordHash: hash, role: 'TEACHER', emailVerifiedAt: new Date() } });
      await prisma.teacher.upsert({ where: { userId: u.id }, update: {}, create: { userId: u.id, employeeId: `FAC-${code}-1`, departmentId: deps[code].id, designation: 'Associate Professor' } });
    }
  }
  const scenarios: [string, string, number, AppStatus][] = [
    ['draft', 'CSE', 1, 'DRAFT'], ['pending', 'CSE', 1, 'PENDING_TEACHER_REVIEW'], ['correction', 'CSE', 2, 'CORRECTION_REQUIRED'],
    ['adminq', 'CSE', 2, 'PENDING_ADMIN_APPROVAL'], ['verified', 'ECE', 1, 'VERIFIED'], ['rejected', 'ECE', 1, 'REJECTED'], ['pending2', 'ECE', 2, 'PENDING_TEACHER_REVIEW'],
  ];
  let n = 0;
  for (const [key, code, year, status] of scenarios) {
    n++; const email = `student.${key}@kys.demo`;
    if (await prisma.user.findUnique({ where: { email } })) continue;
    const u = await prisma.user.create({ data: { fullName: `Demo Student ${key[0].toUpperCase() + key.slice(1)}`, email, collegeId: `demo${2600 + n}`, passwordHash: hash, role: 'STUDENT', emailVerifiedAt: new Date() } });
    const s = await prisma.student.create({ data: { userId: u.id, enrollmentNo: `DEMO${2600 + n}`, dob: new Date('2007-05-14'), gender: 'Female', phone: '9876543210', addressLine: '12 Demo Street', city: 'Nagpur', state: 'Maharashtra', pincode: '440001', guardianName: 'Demo Guardian', guardianRelation: 'Father', guardianPhone: '9876500000', departmentId: deps[code].id, courseId: deps[code].courseId, academicYear: year, semester: year * 2 - 1, sessionId: session.id } });
    const submitted = status !== 'DRAFT';
    const app = await prisma.application.create({ data: { studentId: s.id, sessionId: session.id, status, submittedAt: submitted ? new Date() : null, referenceNo: submitted ? `KYS-2026-9${String(n).padStart(4, '0')}` : null, cohortTeacherId: submitted ? teachers[`${code}${year}`] : null } });
    const ev = (type: string, message: string, to?: AppStatus, role: 'STUDENT' | 'TEACHER' | 'ADMIN' = 'STUDENT') => prisma.applicationEvent.create({ data: { applicationId: app.id, actorUserId: role === 'STUDENT' ? u.id : role === 'ADMIN' ? adminU.id : null, actorRole: role, type, toStatus: to, message } });
    await ev('CREATED', 'Account and draft application created (demo data).', 'DRAFT');
    for (let i = 0; i < DOCS.length; i++) {
      let ds: DocStatus = 'PENDING'; let remarks: string | null = null;
      if (status === 'CORRECTION_REQUIRED') { ds = i === 2 ? 'NEEDS_CORRECTION' : 'VERIFIED'; if (i === 2) remarks = 'Marksheet is cropped — upload the full page.'; }
      if (['PENDING_ADMIN_APPROVAL', 'VERIFIED'].includes(status)) ds = 'VERIFIED';
      if (status === 'REJECTED') ds = i === 0 ? 'REJECTED' : 'VERIFIED';
      if (status === 'REJECTED' && i === 0) remarks = 'Photograph does not meet requirements.';
      const doc = await prisma.document.create({ data: { applicationId: app.id, type: DOCS[i], status: submitted || i < 0 ? ds : 'PENDING', uploadedAt: submitted ? new Date() : null } });
      if (submitted) {
        const f = await demoFile(`${DOCS[i]} (${u.fullName})`);
        const v = await prisma.documentVersion.create({ data: { documentId: doc.id, storageKey: f.key, originalFilename: `${DOCS[i].replace(/\W+/g, '_')}.pdf`, mimeType: 'application/pdf', sizeBytes: f.size, checksum: f.sum, uploadedById: u.id, versionNumber: 1 } });
        if (ds !== 'PENDING') await prisma.documentReview.create({ data: { versionId: v.id, teacherId: teachers[`${code}${year}`], status: ds, remarks } });
      }
    }
    if (submitted) await ev('SUBMITTED', 'Application submitted for class teacher review.', 'PENDING_TEACHER_REVIEW');
    if (status === 'CORRECTION_REQUIRED') await ev('CORRECTION_REQUESTED', 'Class teacher requested document corrections.', 'CORRECTION_REQUIRED', 'TEACHER');
    if (['PENDING_ADMIN_APPROVAL', 'VERIFIED', 'REJECTED'].includes(status)) { await prisma.teacherReport.create({ data: { applicationId: app.id, teacherId: teachers[`${code}${year}`], summary: 'All documents reviewed (demo).', recommendation: status === 'REJECTED' ? 'RECOMMEND_REJECTION' : 'RECOMMEND_APPROVAL' } }); await ev('REPORT_SUBMITTED', 'Class teacher submitted verification report.', 'PENDING_ADMIN_APPROVAL', 'TEACHER'); }
    if (status === 'VERIFIED') {
      const publicId = 'KYS-DEMO0001'; await prisma.digitalId.create({ data: { studentId: s.id, applicationId: app.id, publicId, qrTokenHash: sha256(qrToken(publicId, 1)) } });
      await prisma.adminDecision.create({ data: { applicationId: app.id, adminId: (await prisma.admin.findFirstOrThrow()).id, decision: 'APPROVED' } }); await ev('ID_ISSUED', 'Admin approved; digital ID KYS-DEMO0001 issued.', 'VERIFIED', 'ADMIN');
    }
    if (status === 'REJECTED') { await prisma.adminDecision.create({ data: { applicationId: app.id, adminId: (await prisma.admin.findFirstOrThrow()).id, decision: 'REJECTED', remarks: 'Photograph invalid (demo).' } }); await ev('ADMIN_REJECTED', 'Admin rejected — photograph invalid (demo).', 'REJECTED', 'ADMIN'); }
  }
  console.log(`\nDEMO ACCOUNTS (password for all: ${PW})\n  Admin:    admin@kys.demo\n  Teachers: teacher.<dept>1..4@kys.demo (dept = cse, it, ds, cys, ece, civil, elect)\n  Students: student.draft | pending | correction | adminq | verified | rejected | pending2 @kys.demo\n  Public QR demo: run the app, log in as student.verified@kys.demo → Digital ID → scan.\n`);
}
main().then(() => prisma.$disconnect()).catch((e) => { console.error(e); process.exit(1); });
