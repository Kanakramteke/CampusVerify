import { SiteHeader } from '@/components/SiteHeader';
import Link from 'next/link';
import { resetPassword } from '@/lib/actions/auth';
import { ActionForm } from '@/components/ActionForm';
import { Field } from '@/components/ui';
import { prisma } from '@/lib/db';
import { sha256 } from '@/lib/tokens';
export default async function Page({ searchParams }: { searchParams: { token?: string } }) {
  const t = searchParams.token ? await prisma.authToken.findUnique({ where: { tokenHash: sha256(searchParams.token) } }) : null;
  const valid = t && t.purpose === 'RESET' && !t.usedAt && t.expiresAt > new Date();
  return (<div className="min-h-screen page-bg"><SiteHeader cta="login" /><div className="grid place-items-center p-6 pt-16"><div className="card p-8 w-full max-w-md">{valid ? (<><h1 className="text-xl font-semibold mb-4">Set a new password</h1>
    <ActionForm action={resetPassword} submitLabel="Update password" className="space-y-4"><input type="hidden" name="token" value={searchParams.token} /><Field label="New password" name="password" type="password" /><Field label="Confirm password" name="confirm" type="password" /></ActionForm></>) : (<><h1 className="text-xl font-semibold">Link invalid or expired</h1><p className="text-sm text-slate2 mt-2">Request a new reset link.</p><Link href="/forgot-password" className="btn btn-primary mt-4">Request new link</Link></>)}</div></div></div>);
}