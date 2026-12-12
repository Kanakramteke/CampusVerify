import { prisma } from './db';
/** A teacher sees every student of the department(s) they are mapped to (or belong to), across years. */
export async function teacherScope(userId: string) {
  const teacher = await prisma.teacher.findUnique({ where: { userId }, include: { department: true, mappings: { where: { isActive: true }, include: { department: true, session: true } } } });
  if (!teacher || !teacher.isActive) return null;
  const depIds = Array.from(new Set([teacher.departmentId, ...teacher.mappings.map((m) => m.departmentId)]));
  const studentWhere = { departmentId: { in: depIds } };
  return { teacher, studentWhere, appWhere: { status: { not: 'DRAFT' as const }, student: studentWhere } };
}
/** Server-side check: is this student inside the teacher's department scope? */
export async function teacherCanSee(userId: string, studentId: string) {
  const sc = await teacherScope(userId);
  if (!sc) return null;
  const s = await prisma.student.findFirst({ where: { id: studentId, ...sc.studentWhere } });
  return s ? sc.teacher : null;
}
