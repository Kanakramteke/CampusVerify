import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { TeacherForm } from '@/components/TeacherForm';
import { PageHeader } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: { id: string } }) {
  const t = await prisma.teacher.findUnique({ where: { id: params.id }, include: { user: true } }); if (!t) notFound();
  return (<><PageHeader title="Edit teacher" /><TeacherForm t={t} /></>);
}
