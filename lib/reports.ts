import { prisma } from './db';
import { Prisma } from '@prisma/client';
export async function reportRows(sp: Record<string, string | undefined>) {
  const where: Prisma.ApplicationWhereInput = { status: sp.status ? (sp.status as 'VERIFIED') : undefined, sessionId: sp.session || undefined, createdAt: { gte: sp.from ? new Date(sp.from) : undefined, lte: sp.to ? new Date(sp.to + 'T23:59:59') : undefined }, student: { departmentId: sp.dept || undefined, academicYear: sp.year ? Number(sp.year) : undefined } };
  return prisma.application.findMany({ where, include: { student: { include: { user: true, department: true, session: true } } }, orderBy: { createdAt: 'desc' }, take: 5000 });
}
