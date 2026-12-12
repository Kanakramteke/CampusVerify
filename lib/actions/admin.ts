'use server';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { prisma } from '../db';
import { requireUser } from '../auth';
import { fail, ok, str } from '../utils';
import { logEvent, notify } from '../workflow';
import { newPublicId, qrToken, sha256, randomToken } from '../tokens';
import { sendMail } from '../mail';

const tschema = z.object({ fullName: z.string().min(3), email: z.string().email(), employeeId: z.string().min(2), departmentId: z.string().uuid(), designation: z.string().min(2) });
export async function saveTeacher(fd: FormData) {
  await requireUser('ADMIN');
  const p = tschema.safeParse(Object.fromEntries(fd)); if (!p.success) return fail(p.error.issues[0].message);
  const d = p.data; const email = d.email.toLowerCase(); const id = str(fd, 'id');
  if (id) {
    const t = await prisma.teacher.findUnique({ where: { id }, include: { mappings: { where: { isActive: true } } } }); if (!t) return fail('Teacher not found.');
    if (t.mappings.some((m) => m.departmentId !== d.departmentId)) return fail('Teacher has an active class-teacher mapping in another department. Reassign it first.');
    const clash = await prisma.user.findFirst({ where: { email, id: { not: t.userId } } }); if (clash) return fail('Email already in use.');
    await prisma.$transaction([prisma.user.update({ where: { id: t.userId }, data: { fullName: d.fullName, email, collegeId: d.employeeId.toLowerCase() } }), prisma.teacher.update({ where: { id }, data: { employeeId: d.employeeId, departmentId: d.departmentId, designation: d.designation } })]);
    revalidatePath('/admin/teachers'); redirect('/admin/teachers');
  }
  if (await prisma.user.findUnique({ where: { email } })) return fail('Email already in use.');
  if (await prisma.teacher.findUnique({ where: { employeeId: d.employeeId } })) return fail('Employee ID already exists.');
  const temp = randomToken().slice(0, 10) + 'A1';
  const user = await prisma.user.create({ data: { fullName: d.fullName, email, collegeId: d.employeeId.toLowerCase(), passwordHash: await bcrypt.hash(temp, 10), role: 'TEACHER', emailVerifiedAt: new Date(), teacher: { create: { employeeId: d.employeeId, departmentId: d.departmentId, designation: d.designation } } } });
  await sendMail(email, 'Your KYS teacher account', `Account created for ${user.fullName}. Temporary password: ${temp}. Please change it after first login.`);
  return ok(`Teacher created. Temporary password (shown once): ${temp}`);
}
export async function toggleTeacher(fd: FormData) {
  await requireUser('ADMIN');
  const t = await prisma.teacher.findUnique({ where: { id: str(fd, 'id') }, include: { mappings: { where: { isActive: true } } } }); if (!t) return fail('Not found.');
  if (t.isActive && t.mappings.length) return fail('This teacher is the active class teacher for a live cohort. Assign a replacement in Class Teachers first.');
  await prisma.$transaction([prisma.teacher.update({ where: { id: t.id }, data: { isActive: !t.isActive } }), prisma.user.update({ where: { id: t.userId }, data: { status: t.isActive ? 'INACTIVE' : 'ACTIVE' } })]);
  revalidatePath('/admin/teachers'); return ok(t.isActive ? 'Teacher deactivated.' : 'Teacher activated.');
}
export async function saveDepartment(fd: FormData) {
  await requireUser('ADMIN');
  const name = str(fd, 'name'); const code = str(fd, 'code').toUpperCase(); if (name.length < 2 || code.length < 2) return fail('Name and code are required.');
  if (await prisma.department.findUnique({ where: { code } })) return fail('Department code already exists.');
  const dep = await prisma.department.create({ data: { name, code } });
  await prisma.course.create({ data: { departmentId: dep.id, name: `B.Tech ${name}` } });
  revalidatePath('/admin/departments'); return ok('Department created with a default B.Tech course.');
}
export async function toggleDepartment(fd: FormData) {
  await requireUser('ADMIN');
  const d = await prisma.department.findUnique({ where: { id: str(fd, 'id') }, include: { mappings: { where: { isActive: true } } } }); if (!d) return fail('Not found.');
  if (d.isActive && d.mappings.length) return fail('Department has live class-teacher mappings. End them first.');
  await prisma.department.update({ where: { id: d.id }, data: { isActive: !d.isActive } }); revalidatePath('/admin/departments'); return ok('Department updated.');
}
export async function saveMapping(fd: FormData) {
  const admin = await requireUser('ADMIN');
  const departmentId = str(fd, 'departmentId'), teacherId = str(fd, 'teacherId'), sessionId = str(fd, 'sessionId'); const year = Number(str(fd, 'academicYear'));
  if (!departmentId || !teacherId || !sessionId || !(year >= 1 && year <= 6)) return fail('Select session, department, year and teacher.');
  const t = await prisma.teacher.findUnique({ where: { id: teacherId } });
  if (!t || !t.isActive || t.departmentId !== departmentId) return fail('Teacher must be active and belong to the selected department.');
  await prisma.$transaction(async (tx) => {
    await tx.classTeacherMapping.updateMany({ where: { departmentId, academicYear: year, sessionId, isActive: true }, data: { isActive: false, endedAt: new Date() } });
    await tx.classTeacherMapping.create({ data: { teacherId, departmentId, academicYear: year, sessionId, createdByUserId: admin.id } });
  });
  revalidatePath('/admin/class-teachers'); return ok('Class teacher mapping saved.');
}
export async function endMapping(fd: FormData) {
  await requireUser('ADMIN');
  await prisma.classTeacherMapping.update({ where: { id: str(fd, 'id') }, data: { isActive: false, endedAt: new Date() } }); revalidatePath('/admin/class-teachers'); return ok('Mapping ended.');
}

export async function decideApplication(fd: FormData) {
  const u = await requireUser('ADMIN');
  const admin = await prisma.admin.findUniqueOrThrow({ where: { userId: u.id } });
  const appId = str(fd, 'applicationId'); const dec = str(fd, 'decision'); const remarks = str(fd, 'remarks');
  if (!['APPROVED', 'REJECTED', 'CORRECTION_REQUESTED'].includes(dec)) return fail('Choose a decision.');
  if (dec !== 'APPROVED' && remarks.length < 5) return fail('A reason is required for rejection or correction.');
  const app = await prisma.application.findUnique({ where: { id: appId }, include: { student: true } });
  if (!app || app.status !== 'PENDING_ADMIN_APPROVAL') return fail('Application is not awaiting an admin decision.');
  const to = dec === 'APPROVED' ? 'VERIFIED' : dec === 'REJECTED' ? 'REJECTED' : 'CORRECTION_REQUIRED';
  await prisma.$transaction(async (tx) => {
    await tx.adminDecision.create({ data: { applicationId: appId, adminId: admin.id, decision: dec as 'APPROVED', remarks } });
    await tx.application.update({ where: { id: appId }, data: { status: to } });
    await logEvent(tx, { applicationId: appId, actorUserId: u.id, actorRole: 'ADMIN', type: 'ADMIN_' + dec, from: app.status, to, message: `Admin ${dec.replaceAll('_', ' ').toLowerCase()}${remarks ? ' — ' + remarks : ''}` });
    if (dec === 'CORRECTION_REQUESTED') for (const id of fd.getAll('docIds').map(String)) await tx.document.updateMany({ where: { id, applicationId: appId }, data: { status: 'NEEDS_CORRECTION' } });
    if (dec === 'APPROVED') {
      const ex = await tx.digitalId.findUnique({ where: { studentId: app.studentId } });
      if (!ex) { const publicId = newPublicId(); await tx.digitalId.create({ data: { studentId: app.studentId, applicationId: appId, publicId, qrTokenHash: sha256(qrToken(publicId, 1)) } }); await logEvent(tx, { applicationId: appId, actorUserId: u.id, actorRole: 'ADMIN', type: 'ID_ISSUED', message: `Digital ID ${publicId} issued.` }); }
      else await tx.digitalId.update({ where: { id: ex.id }, data: { status: 'ACTIVE', revokedAt: null, reason: null } });
    }
    await notify(tx, [app.student.userId], dec === 'APPROVED' ? 'Verified — ID issued' : dec === 'REJECTED' ? 'Application rejected' : 'Correction requested', dec === 'APPROVED' ? 'Your digital student ID is ready.' : remarks, dec === 'APPROVED' ? '/student/digital-id' : dec === 'REJECTED' ? '/student/application' : '/student/documents');
  });
  revalidatePath('/admin', 'layout'); return ok('Decision recorded.');
}

export async function manageId(fd: FormData) {
  const u = await requireUser('ADMIN');
  const id = await prisma.digitalId.findUnique({ where: { id: str(fd, 'id') }, include: { student: true } }); if (!id) return fail('Not found.');
  const action = str(fd, 'action'); const reason = str(fd, 'reason');
  if (reason.length < 5) return fail('A reason is required.');
  const data = action === 'REVOKE' ? { status: 'REVOKED' as const, revokedAt: new Date(), reason } : action === 'SUSPEND' ? { status: 'SUSPENDED' as const, reason } : action === 'REACTIVATE' ? { status: 'ACTIVE' as const, revokedAt: null, reason: null } : action === 'REISSUE' ? { status: 'ACTIVE' as const, qrVersion: id.qrVersion + 1, qrTokenHash: sha256(qrToken(id.publicId, id.qrVersion + 1)), revokedAt: null, reason: null, issuedAt: new Date() } : null;
  if (!data) return fail('Unknown action.');
  await prisma.$transaction(async (tx) => {
    await tx.digitalId.update({ where: { id: id.id }, data });
    await logEvent(tx, { applicationId: id.applicationId, actorUserId: u.id, actorRole: 'ADMIN', type: 'ID_' + action, message: `Digital ID ${action.toLowerCase()}: ${reason}` });
    await notify(tx, [id.student.userId], `Digital ID ${action.toLowerCase()}d`.replace('ed', 'ed'), reason, '/student/digital-id');
  });
  revalidatePath('/admin/digital-ids'); return ok('Digital ID updated.');
}
