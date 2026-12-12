import { prisma } from './db';
import { sha256 } from './tokens';
export async function verifyQr(token: string) {
  const id = await prisma.digitalId.findUnique({ where: { qrTokenHash: sha256(token) }, include: { student: { include: { user: true, department: true, course: true, session: true } } } });
  if (!id) return { state: 'INVALID' as const };
  if (id.expiresAt && id.expiresAt < new Date()) return { state: 'EXPIRED' as const };
  if (id.status !== 'ACTIVE') return { state: id.status as 'REVOKED' | 'SUSPENDED' };
  const s = id.student;
  return { state: 'VALID' as const, name: s.user.fullName, institution: s.college, department: s.department.name, program: s.course.name, session: s.session.name, idNumber: id.publicId };
}
