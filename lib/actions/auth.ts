'use server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { prisma } from '../db';
import { createSession, clearSession, homeFor, requireUser } from '../auth';
import { fail, ok, str } from '../utils';
import { randomToken, sha256 } from '../tokens';
import { sendMail } from '../mail';
import { DOC_TYPES } from '../constants';

const attempts = new Map<string, { n: number; t: number }>();
function limited(key: string) {
  const a = attempts.get(key); const now = Date.now();
  if (!a || now - a.t > 15 * 60_000) { attempts.set(key, { n: 1, t: now }); return false; }
  a.n++; return a.n > 8;
}

export async function login(fd: FormData) {
  const id = str(fd, 'identifier').toLowerCase(); const pw = str(fd, 'password');
  if (!id || !pw) return fail('Enter your email / college ID and password.');
  if (limited(id)) return fail('Too many attempts. Try again in a few minutes.');
  const user = await prisma.user.findFirst({ where: { OR: [{ email: id }, { collegeId: { equals: id, mode: 'insensitive' } }] } });
  if (!user || !(await bcrypt.compare(pw, user.passwordHash))) return fail('Invalid credentials.');
  if (user.status !== 'ACTIVE') return fail('This account is inactive. Please contact the administrator.');
  const picked = str(fd, 'role').toUpperCase();
  if (['STUDENT', 'TEACHER', 'ADMIN'].includes(picked) && picked !== user.role) return fail(`This account is not a ${picked.toLowerCase()} account.`);
  await createSession(user.id, user.role);
  redirect(homeFor(user.role));
}
export async function logout() { clearSession(); redirect('/login'); }

const reg = z.object({
  fullName: z.string().min(3), email: z.string().email(), password: z.string().min(8, 'Password must be at least 8 characters'),
  enrollmentNo: z.string().min(3), phone: z.string().regex(/^[0-9+\- ]{10,15}$/, 'Enter a valid phone number'), dob: z.string().min(8), gender: z.string().min(1), bloodGroup: z.string().optional(),
  addressLine: z.string().min(3), city: z.string().min(2), state: z.string().min(2), pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
  guardianName: z.string().min(3), guardianRelation: z.string().min(2), guardianPhone: z.string().regex(/^[0-9+\- ]{10,15}$/, 'Enter a valid guardian phone'),
  departmentId: z.string().uuid(), courseId: z.string().uuid(), sessionId: z.string().uuid(), academicYear: z.coerce.number().int().min(1).max(6), semester: z.coerce.number().int().min(1).max(12),
});
export async function registerStudent(fd: FormData) {
  const p = reg.safeParse(Object.fromEntries(fd));
  if (!p.success) return fail(p.error.issues[0].message);
  const d = p.data; const email = d.email.toLowerCase();
  if (limited('reg:' + email)) return fail('Too many attempts.');
  const course = await prisma.course.findFirst({ where: { id: d.courseId, departmentId: d.departmentId, isActive: true } });
  if (!course) return fail('Selected course does not belong to the selected department.');
  if (await prisma.user.findUnique({ where: { email } })) return fail('An account with this email already exists.');
  if (await prisma.student.findUnique({ where: { enrollmentNo: d.enrollmentNo } })) return fail('This enrollment number is already registered.');
  const user = await prisma.$transaction(async (tx) => {
    const u = await tx.user.create({ data: { fullName: d.fullName, email, collegeId: d.enrollmentNo.toLowerCase(), passwordHash: await bcrypt.hash(d.password, 10), role: 'STUDENT' } });
    const s = await tx.student.create({ data: { userId: u.id, enrollmentNo: d.enrollmentNo, dob: new Date(d.dob), gender: d.gender, bloodGroup: d.bloodGroup || null, phone: d.phone, addressLine: d.addressLine, city: d.city, state: d.state, pincode: d.pincode, guardianName: d.guardianName, guardianRelation: d.guardianRelation, guardianPhone: d.guardianPhone, departmentId: d.departmentId, courseId: d.courseId, academicYear: d.academicYear, semester: d.semester, sessionId: d.sessionId } });
    const a = await tx.application.create({ data: { studentId: s.id, sessionId: d.sessionId } });
    await tx.document.createMany({ data: DOC_TYPES.map((t) => ({ applicationId: a.id, type: t.type, required: t.required })) });
    await tx.applicationEvent.create({ data: { applicationId: a.id, actorUserId: u.id, actorRole: 'STUDENT', type: 'CREATED', toStatus: 'DRAFT', message: 'Account and draft application created.' } });
    const raw = randomToken();
    await tx.authToken.create({ data: { userId: u.id, tokenHash: sha256(raw), purpose: 'VERIFY_EMAIL', expiresAt: new Date(Date.now() + 48 * 3600_000) } });
    await sendMail(email, 'Verify your KYS email', `${process.env.APP_URL || 'http://localhost:3000'}/verify-email?token=${raw}`);
    return u;
  });
  await createSession(user.id, 'STUDENT');
  redirect('/student/documents');
}

export async function forgotPassword(fd: FormData) {
  const email = str(fd, 'email').toLowerCase();
  if (limited('fp:' + email)) return fail('Too many requests. Try again later.');
  const u = await prisma.user.findUnique({ where: { email } });
  if (u && u.status === 'ACTIVE') {
    const raw = randomToken();
    await prisma.authToken.create({ data: { userId: u.id, tokenHash: sha256(raw), purpose: 'RESET', expiresAt: new Date(Date.now() + 3600_000) } });
    await sendMail(email, 'Reset your KYS password', `${process.env.APP_URL || 'http://localhost:3000'}/reset-password?token=${raw}`);
  }
  return ok('If that email is registered, a reset link has been sent. (In development, see storage/mail-outbox.log.)');
}
export async function resetPassword(fd: FormData) {
  const token = str(fd, 'token'); const pw = str(fd, 'password');
  if (pw.length < 8) return fail('Password must be at least 8 characters.');
  if (pw !== str(fd, 'confirm')) return fail('Passwords do not match.');
  const t = await prisma.authToken.findUnique({ where: { tokenHash: sha256(token) } });
  if (!t || t.purpose !== 'RESET' || t.usedAt || t.expiresAt < new Date()) return fail('This link is invalid or has expired.');
  await prisma.$transaction([
    prisma.user.update({ where: { id: t.userId }, data: { passwordHash: await bcrypt.hash(pw, 10) } }),
    prisma.authToken.update({ where: { id: t.id }, data: { usedAt: new Date() } }),
  ]);
  redirect('/login?reset=1');
}

const acct = z.object({
  fullName: z.string().trim().min(3, 'Enter your full name'), email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'), confirm: z.string(),
});
/** Public Create Account: name, email, password only. Always creates a STUDENT; ADMIN/TEACHER can never be self-assigned. */
export async function createAccount(fd: FormData) {
  const p = acct.safeParse(Object.fromEntries(fd));
  if (!p.success) return fail(p.error.issues[0].message);
  const d = p.data; const email = d.email.toLowerCase();
  if (d.password !== d.confirm) return fail('Passwords do not match.');
  if (limited('acct:' + email)) return fail('Too many attempts.');
  if (await prisma.user.findUnique({ where: { email } })) return fail('An account with this email already exists.');
  const user = await prisma.$transaction(async (tx) => {
    const u = await tx.user.create({ data: { fullName: d.fullName, email, passwordHash: await bcrypt.hash(d.password, 10), role: 'STUDENT' } });
    const raw = randomToken();
    await tx.authToken.create({ data: { userId: u.id, tokenHash: sha256(raw), purpose: 'VERIFY_EMAIL', expiresAt: new Date(Date.now() + 48 * 3600_000) } });
    await sendMail(email, 'Verify your KYS email', `${process.env.APP_URL || 'http://localhost:3000'}/verify-email?token=${raw}`);
    return u;
  });
  await createSession(user.id, 'STUDENT');
  redirect('/student/registration');
}

const detail = z.object({
  enrollmentNo: z.string().min(3), phone: z.string().regex(/^[0-9+\- ]{10,15}$/, 'Enter a valid phone number'), dob: z.string().min(8), gender: z.string().min(1), bloodGroup: z.string().optional(),
  addressLine: z.string().min(3), city: z.string().min(2), state: z.string().min(2), pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
  guardianName: z.string().min(3), guardianRelation: z.string().min(2), guardianPhone: z.string().regex(/^[0-9+\- ]{10,15}$/, 'Enter a valid guardian phone'),
  departmentId: z.string().uuid(), courseId: z.string().uuid(), sessionId: z.string().uuid(), academicYear: z.coerce.number().int().min(1).max(6), semester: z.coerce.number().int().min(1).max(12),
});
/** Detailed Student Registration for an already-logged-in student account. */
export async function completeStudentRegistration(fd: FormData) {
  const u = await requireUser('STUDENT');
  const p = detail.safeParse(Object.fromEntries(fd));
  if (!p.success) return fail(p.error.issues[0].message);
  const d = p.data;
  if (await prisma.student.findUnique({ where: { userId: u.id } })) return fail('Your registration is already submitted.');
  const course = await prisma.course.findFirst({ where: { id: d.courseId, departmentId: d.departmentId, isActive: true } });
  if (!course) return fail('Selected course does not belong to the selected department.');
  if (await prisma.student.findUnique({ where: { enrollmentNo: d.enrollmentNo } })) return fail('This enrollment number is already registered.');
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: u.id }, data: { collegeId: d.enrollmentNo.toLowerCase() } });
    const s = await tx.student.create({ data: { userId: u.id, enrollmentNo: d.enrollmentNo, dob: new Date(d.dob), gender: d.gender, bloodGroup: d.bloodGroup || null, phone: d.phone, addressLine: d.addressLine, city: d.city, state: d.state, pincode: d.pincode, guardianName: d.guardianName, guardianRelation: d.guardianRelation, guardianPhone: d.guardianPhone, departmentId: d.departmentId, courseId: d.courseId, academicYear: d.academicYear, semester: d.semester, sessionId: d.sessionId } });
    const a = await tx.application.create({ data: { studentId: s.id, sessionId: d.sessionId } });
    await tx.document.createMany({ data: DOC_TYPES.map((t) => ({ applicationId: a.id, type: t.type, required: t.required })) });
    await tx.applicationEvent.create({ data: { applicationId: a.id, actorUserId: u.id, actorRole: 'STUDENT', type: 'CREATED', toStatus: 'DRAFT', message: 'Student registration saved and draft application created.' } });
  });
  redirect('/student/documents');
}
