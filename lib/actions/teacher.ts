'use server';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';
import { requireUser } from '../auth';
import { fail, ok, str } from '../utils';
import { REVIEWABLE } from '../constants';
import { teacherCanSee } from '../scope';
import { logEvent, notify, adminUserIds } from '../workflow';

async function ctx(appId: string) {
  const u = await requireUser('TEACHER');
  const app = await prisma.application.findUnique({ where: { id: appId }, include: { student: { include: { user: true } }, documents: { include: { versions: { orderBy: { versionNumber: 'desc' }, include: { review: true } } } } } });
  if (!app) return null;
  const teacher = await teacherCanSee(u.id, app.studentId);
  return teacher ? { u, teacher, app } : null;
}

export async function reviewDocument(fd: FormData) {
  const doc = await prisma.document.findUnique({ where: { id: str(fd, 'documentId') }, include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } } });
  if (!doc) return fail('Document not found.');
  const c = await ctx(doc.applicationId);
  if (!c) return fail('You are not authorised to review this student.');
  if (!REVIEWABLE.includes(c.app.status)) return fail('This application is not open for review.');
  const status = str(fd, 'status') as 'VERIFIED' | 'NEEDS_CORRECTION' | 'FLAGGED' | 'REJECTED'; const remarks = str(fd, 'remarks');
  if (!['VERIFIED', 'NEEDS_CORRECTION', 'FLAGGED', 'REJECTED'].includes(status)) return fail('Choose a decision.');
  if (status !== 'VERIFIED' && remarks.length < 5) return fail('A remark is required for this decision.');
  const v = doc.versions[0]; if (!v) return fail('No file uploaded.');
  await prisma.$transaction(async (tx) => {
    await tx.documentReview.upsert({ where: { versionId: v.id }, update: { status, remarks, teacherId: c.teacher.id, reviewedAt: new Date() }, create: { versionId: v.id, status, remarks, teacherId: c.teacher.id } });
    await tx.document.update({ where: { id: doc.id }, data: { status } });
    if (c.app.status !== 'UNDER_TEACHER_REVIEW') { await tx.application.update({ where: { id: c.app.id }, data: { status: 'UNDER_TEACHER_REVIEW' } }); await logEvent(tx, { applicationId: c.app.id, actorUserId: c.u.id, actorRole: 'TEACHER', type: 'REVIEW_STARTED', from: c.app.status, to: 'UNDER_TEACHER_REVIEW', message: 'Class teacher started review.' }); }
    await logEvent(tx, { applicationId: c.app.id, actorUserId: c.u.id, actorRole: 'TEACHER', type: 'DOC_REVIEWED', message: `${doc.type}: ${status.replaceAll('_', ' ').toLowerCase()}${remarks ? ' — ' + remarks : ''}`, documentId: doc.id });
  });
  revalidatePath('/teacher', 'layout');
  return ok('Review saved.');
}

export async function requestCorrection(fd: FormData) {
  const c = await ctx(str(fd, 'applicationId'));
  if (!c) return fail('You are not authorised to review this student.');
  if (!REVIEWABLE.includes(c.app.status)) return fail('This application is not open for review.');
  if (!c.app.documents.some((d) => ['NEEDS_CORRECTION', 'REJECTED'].includes(d.status))) return fail('Mark at least one document as Needs correction first.');
  await prisma.$transaction(async (tx) => {
    await tx.application.update({ where: { id: c.app.id }, data: { status: 'CORRECTION_REQUIRED' } });
    await logEvent(tx, { applicationId: c.app.id, actorUserId: c.u.id, actorRole: 'TEACHER', type: 'CORRECTION_REQUESTED', from: c.app.status, to: 'CORRECTION_REQUIRED', message: 'Class teacher requested document corrections.' });
    await notify(tx, [c.app.student.userId], 'Correction requested', 'Your class teacher requested changes to one or more documents.', '/student/documents');
  });
  revalidatePath('/teacher', 'layout');
  return ok('Correction request sent to the student.');
}

export async function submitReport(fd: FormData) {
  const c = await ctx(str(fd, 'applicationId'));
  if (!c) return fail('You are not authorised to review this student.');
  if (!REVIEWABLE.includes(c.app.status)) return fail('This application is not open for review.');
  const summary = str(fd, 'summary'); const rec = str(fd, 'recommendation');
  if (summary.length < 10) return fail('Write a short summary for the admin.');
  if (!['RECOMMEND_APPROVAL', 'RECOMMEND_REJECTION', 'NEEDS_ADMIN_ATTENTION'].includes(rec)) return fail('Choose a recommendation.');
  if (c.app.documents.some((d) => d.status === 'PENDING' || d.status === 'NEEDS_CORRECTION')) return fail('Review every required document (and resolve pending corrections) before submitting.');
  await prisma.$transaction(async (tx) => {
    await tx.teacherReport.create({ data: { applicationId: c.app.id, teacherId: c.teacher.id, summary, recommendation: rec } });
    await tx.application.update({ where: { id: c.app.id }, data: { status: 'PENDING_ADMIN_APPROVAL' } });
    await logEvent(tx, { applicationId: c.app.id, actorUserId: c.u.id, actorRole: 'TEACHER', type: 'REPORT_SUBMITTED', from: c.app.status, to: 'PENDING_ADMIN_APPROVAL', message: 'Class teacher submitted verification report.' });
    await notify(tx, [c.app.student.userId], 'Teacher review completed', 'Your application is now with the admin for the final decision.', '/student/status');
    await notify(tx, await adminUserIds(tx), 'Application awaiting decision', `${c.app.student.user.fullName} — teacher report submitted.`, `/admin/applications?id=${c.app.id}`);
  });
  revalidatePath('/teacher', 'layout');
  return ok('Report submitted to admin.');
}
