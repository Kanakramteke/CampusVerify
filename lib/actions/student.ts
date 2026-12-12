'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '../db';
import { requireUser } from '../auth';
import { fail, ok, str } from '../utils';
import { checkUpload } from '../validate';
import { saveFile } from '../storage';
import { logEvent, notify, cohortTeacherUserIds } from '../workflow';

const prof = z.object({
  phone: z.string().regex(/^[0-9+\- ]{10,15}$/, 'Enter a valid phone number'), addressLine: z.string().min(3), city: z.string().min(2), state: z.string().min(2), pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
  guardianName: z.string().min(3), guardianRelation: z.string().min(2), guardianPhone: z.string().regex(/^[0-9+\- ]{10,15}$/, 'Enter a valid guardian phone'),
  fullName: z.string().min(3), enrollmentNo: z.string().min(3), departmentId: z.string().uuid(), courseId: z.string().uuid(), academicYear: z.coerce.number().int().min(1).max(6), semester: z.coerce.number().int().min(1).max(12),
});
export async function updateProfile(fd: FormData) {
  const u = await requireUser('STUDENT');
  const p = prof.safeParse(Object.fromEntries(fd));
  if (!p.success) return fail(p.error.issues[0].message);
  const d = p.data;
  const s = await prisma.student.findUniqueOrThrow({ where: { userId: u.id }, include: { application: true, digitalId: true } });
  if (!(await prisma.course.findFirst({ where: { id: d.courseId, departmentId: d.departmentId } }))) return fail('Course does not belong to department.');
  if (d.enrollmentNo !== s.enrollmentNo && (await prisma.student.findUnique({ where: { enrollmentNo: d.enrollmentNo } }))) return fail('Enrollment number already in use.');
  const critical = d.fullName !== u.fullName || d.enrollmentNo !== s.enrollmentNo || d.departmentId !== s.departmentId || d.courseId !== s.courseId || d.academicYear !== s.academicYear;
  const app = s.application!;
  const locked = ['PENDING_TEACHER_REVIEW', 'UNDER_TEACHER_REVIEW', 'PENDING_ADMIN_APPROVAL', 'RESUBMITTED'].includes(app.status);
  if (locked && critical) return fail('Identity/academic fields cannot be changed while your application is under review.');
  if (critical && app.status === 'VERIFIED' && str(fd, 'confirmCritical') !== 'yes') return fail('Tick the confirmation: changing identity/academic details requires re-verification.');
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: u.id }, data: { fullName: d.fullName, collegeId: d.enrollmentNo.toLowerCase() } });
    await tx.student.update({ where: { id: s.id }, data: { phone: d.phone, addressLine: d.addressLine, city: d.city, state: d.state, pincode: d.pincode, guardianName: d.guardianName, guardianRelation: d.guardianRelation, guardianPhone: d.guardianPhone, enrollmentNo: d.enrollmentNo, departmentId: d.departmentId, courseId: d.courseId, academicYear: d.academicYear, semester: d.semester } });
    if (critical && app.status === 'VERIFIED') {
      await tx.application.update({ where: { id: app.id }, data: { status: 'PENDING_TEACHER_REVIEW', cohortTeacherId: null } });
      await tx.document.updateMany({ where: { applicationId: app.id }, data: { status: 'PENDING' } });
      if (s.digitalId) await tx.digitalId.update({ where: { id: s.digitalId.id }, data: { status: 'SUSPENDED', reason: 'Profile changed — re-verification required' } });
      await logEvent(tx, { applicationId: app.id, actorUserId: u.id, actorRole: 'STUDENT', type: 'REVERIFY', from: 'VERIFIED', to: 'PENDING_TEACHER_REVIEW', message: 'Critical profile details changed; previous verified state suspended pending re-verification.' });
      const fresh = await tx.student.findUniqueOrThrow({ where: { id: s.id } });
      await notify(tx, (await cohortTeacherUserIds(tx, fresh)).map((t) => t.userId), 'Re-verification needed', `${d.fullName} changed verified details.`, `/teacher/students/${s.id}/verification`);
    }
  });
  revalidatePath('/student', 'layout');
  return ok('Profile saved.');
}

export async function uploadDocument(fd: FormData) {
  const u = await requireUser('STUDENT');
  const docId = str(fd, 'documentId'); const file = fd.get('file');
  if (!(file instanceof File) || file.size === 0) return fail('Choose a file to upload.');
  const doc = await prisma.document.findFirst({ where: { id: docId, application: { student: { userId: u.id } } }, include: { application: true, versions: true } });
  if (!doc) return fail('Document not found.');
  const editable = doc.application.status === 'DRAFT' || (doc.application.status === 'CORRECTION_REQUIRED' && ['NEEDS_CORRECTION', 'REJECTED', 'FLAGGED'].includes(doc.status)) || doc.versions.length === 0;
  if (!editable) return fail('This document cannot be replaced right now.');
  const buf = Buffer.from(await file.arrayBuffer());
  const c = checkUpload(file.name, file.size, buf);
  if (!c.ok) return fail(c.message);
  const { key, checksum } = await saveFile(buf, c.ext);
  await prisma.$transaction(async (tx) => {
    await tx.documentVersion.create({ data: { documentId: doc.id, storageKey: key, originalFilename: file.name.slice(0, 120), mimeType: c.mime, sizeBytes: file.size, checksum, uploadedById: u.id, versionNumber: doc.versions.length + 1 } });
    await tx.document.update({ where: { id: doc.id }, data: { status: 'PENDING', uploadedAt: new Date() } });
    await logEvent(tx, { applicationId: doc.applicationId, actorUserId: u.id, actorRole: 'STUDENT', type: doc.versions.length ? 'DOC_REPLACED' : 'DOC_UPLOADED', message: `${doc.type}: ${doc.versions.length ? 'new version v' + (doc.versions.length + 1) + ' uploaded' : 'uploaded'}.`, documentId: doc.id });
  });
  revalidatePath('/student', 'layout');
  return ok(`${doc.type} uploaded.`);
}

export async function submitApplication() {
  const u = await requireUser('STUDENT');
  const s = await prisma.student.findUniqueOrThrow({ where: { userId: u.id }, include: { application: { include: { documents: { include: { versions: true } } } } } });
  const app = s.application!;
  if (!['DRAFT', 'CORRECTION_REQUIRED'].includes(app.status)) return fail('Application cannot be submitted in its current state.');
  const need = ['phone', 'addressLine', 'city', 'state', 'pincode', 'guardianName', 'guardianPhone', 'dob'] as const;
  if (need.some((k) => !s[k])) return fail('Complete your profile before submitting.');
  if (app.documents.some((d) => d.required && d.versions.length === 0)) return fail('Upload all required documents first.');
  if (app.documents.some((d) => ['NEEDS_CORRECTION', 'REJECTED'].includes(d.status))) return fail('Replace the documents that need correction first.');
  const teachers = await prisma.classTeacherMapping.findFirst({ where: { departmentId: s.departmentId, academicYear: s.academicYear, sessionId: s.sessionId, isActive: true }, include: { teacher: true } });
  if (!teachers) return fail('No class teacher is mapped to your department/year/session yet. Please contact the administrator.');
  const resub = app.status === 'CORRECTION_REQUIRED';
  await prisma.$transaction(async (tx) => {
    const count = await tx.application.count({ where: { referenceNo: { not: null } } });
    await tx.application.update({ where: { id: app.id }, data: { status: resub ? 'RESUBMITTED' : 'PENDING_TEACHER_REVIEW', submittedAt: app.submittedAt ?? new Date(), referenceNo: app.referenceNo ?? `KYS-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`, cohortTeacherId: teachers.teacherId } });
    await logEvent(tx, { applicationId: app.id, actorUserId: u.id, actorRole: 'STUDENT', type: resub ? 'RESUBMITTED' : 'SUBMITTED', from: app.status, to: resub ? 'RESUBMITTED' : 'PENDING_TEACHER_REVIEW', message: resub ? 'Student resubmitted corrected documents.' : 'Application submitted for class teacher review.' });
    await notify(tx, [teachers.teacher.userId], resub ? 'Resubmission received' : 'New submission', `${u.fullName} ${resub ? 'resubmitted' : 'submitted'} an application.`, `/teacher/students/${s.id}/verification`);
    await notify(tx, [u.id], 'Submission received', 'Your application is awaiting class teacher review.', '/student/status');
  });
  revalidatePath('/student', 'layout');
  return ok(resub ? 'Resubmitted for review.' : 'Application submitted.');
}
