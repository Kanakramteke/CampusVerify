'use server';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';
import { getSession, requireUser } from '../auth';
import { fail, ok, str } from '../utils';
export async function markRead(fd: FormData) {
  const u = await requireUser(); const id = str(fd, 'id');
  await prisma.notification.updateMany({ where: id ? { id, userId: u.id } : { userId: u.id, readAt: null }, data: { readAt: new Date() } });
  revalidatePath('/', 'layout'); return ok(id ? 'Marked as read.' : 'All marked as read.');
}
export async function changePassword(fd: FormData) {
  const u = await requireUser(); const np = str(fd, 'newPassword');
  if (!(await bcrypt.compare(str(fd, 'current'), u.passwordHash))) return fail('Current password is incorrect.');
  if (np.length < 8) return fail('New password must be at least 8 characters.');
  if (np !== str(fd, 'confirm')) return fail('Passwords do not match.');
  await prisma.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(np, 10) } }); return ok('Password changed.');
}
export async function savePrefs(fd: FormData) {
  const u = await requireUser();
  const fullName = str(fd, 'fullName'); if (fullName.length < 3) return fail('Name is too short.');
  await prisma.user.update({ where: { id: u.id }, data: { fullName: u.role === 'STUDENT' ? u.fullName : fullName, emailNotifications: fd.get('emailNotifications') === 'on' } }); revalidatePath('/', 'layout'); return ok('Settings saved.');
}
export async function submitSupport(fd: FormData) {
  const u = await getSession(); const subject = str(fd, 'subject'); const message = str(fd, 'message');
  if (subject.length < 4 || message.length < 10) return fail('Please provide a subject and a detailed message.');
  await prisma.supportRequest.create({ data: { userId: u?.id, subject, message } }); return ok('Support request sent. We will get back to you.');
}
