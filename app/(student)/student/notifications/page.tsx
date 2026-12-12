import { requireUser } from '@/lib/auth';
import { NotificationList } from '@/components/panels';
import { PageHeader } from '@/components/ui';
export const dynamic = 'force-dynamic';
export default async function Page() { const u = await requireUser('STUDENT'); return (<><PageHeader title="Notifications" /><NotificationList userId={u.id} /></>); }
