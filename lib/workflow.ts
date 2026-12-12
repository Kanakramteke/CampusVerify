import { AppStatus, Prisma, Role } from '@prisma/client';
export type Tx = Prisma.TransactionClient;
export async function logEvent(tx: Tx, d: { applicationId: string; actorUserId?: string | null; actorRole?: Role | 'SYSTEM'; type: string; from?: AppStatus | null; to?: AppStatus | null; message: string; documentId?: string }) {
  return tx.applicationEvent.create({ data: { applicationId: d.applicationId, actorUserId: d.actorUserId ?? null, actorRole: d.actorRole ?? 'SYSTEM', type: d.type, fromStatus: d.from ?? null, toStatus: d.to ?? null, message: d.message, documentId: d.documentId } });
}
export async function notify(tx: Tx, userIds: string[], title: string, message: string, link: string) {
  if (!userIds.length) return;
  await tx.notification.createMany({ data: userIds.map((userId) => ({ userId, title, message, link })) });
}
/** Cohort routing: teachers whose ACTIVE mapping equals the student's department + year + session. */
export async function cohortTeacherUserIds(tx: Tx, s: { departmentId: string; academicYear: number; sessionId: string }) {
  const m = await tx.teacher.findMany({ where: { departmentId: s.departmentId, isActive: true } });
  return m.map((x) => ({ teacherId: x.id, userId: x.userId }));
}
export const adminUserIds = async (tx: Tx) => (await tx.user.findMany({ where: { role: 'ADMIN', status: 'ACTIVE' }, select: { id: true } })).map((u) => u.id);
export function nextAction(status: AppStatus, docs: { status: string; versions: unknown[] }[]) {
  const missing = docs.some((d) => d.versions.length === 0);
  switch (status) {
    case 'DRAFT': return missing ? { text: 'Upload your missing documents', href: '/student/documents' } : { text: 'Review and submit your application', href: '/student/documents' };
    case 'CORRECTION_REQUIRED': return { text: 'Correct the flagged documents and resubmit', href: '/student/documents' };
    case 'PENDING_TEACHER_REVIEW': case 'UNDER_TEACHER_REVIEW': case 'RESUBMITTED': return { text: 'Waiting for class teacher review', href: '/student/status' };
    case 'PENDING_ADMIN_APPROVAL': return { text: 'Waiting for admin decision', href: '/student/status' };
    case 'VERIFIED': return { text: 'Download your digital student ID', href: '/student/digital-id' };
    default: return { text: 'Your application was rejected — see remarks', href: '/student/application' };
  }
}
