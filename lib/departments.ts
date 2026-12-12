import { prisma } from './db';
export const DEPARTMENTS: [string, string][] = [
  ['Computer Science & Engineering', 'CSE'],
  ['Information Technology', 'IT'],
  ['Data Science', 'DS'],
  ['Cyber Security', 'CYS'],
  ['Electronics & Telecommunication Engineering', 'ECE'],
  ['Civil Engineering', 'CIVIL'],
  ['Electrical Engineering', 'ELECT'],
];
/** Makes sure every branch + one course per branch exists. Safe to call repeatedly. */
export async function ensureDepartments() {
  for (const [name, code] of DEPARTMENTS) {
    const d = await prisma.department.upsert({ where: { code }, update: { name, isActive: true }, create: { name, code } });
    const c = await prisma.course.findFirst({ where: { departmentId: d.id } });
    if (!c) await prisma.course.create({ data: { departmentId: d.id, name: `B.Tech ${code}` } });
  }
}
