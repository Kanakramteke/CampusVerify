import { notFound } from 'next/navigation';
import { getStudent } from '@/components/panels';
import { AdminApplication } from '@/components/AdminApplication';
import { PageHeader, StatusBadge } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: { id: string } }) {
  const s = await getStudent({ id: params.id }); if (!s) notFound();
  return (<><PageHeader title={s.user.fullName} sub={`${s.enrollmentNo} · Ref ${s.application?.referenceNo ?? '—'}${s.digitalId ? ' · ID ' + s.digitalId.publicId : ''}`}><StatusBadge status={s.application?.status} /></PageHeader><AdminApplication s={s} /></>);
}
