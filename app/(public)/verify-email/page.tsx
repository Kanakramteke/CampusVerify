import Link from 'next/link';
import { prisma } from '@/lib/db';
import { sha256 } from '@/lib/tokens';
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }: { searchParams: { token?: string } }) {
  let state: 'ok' | 'bad' = 'bad';
  const t = searchParams.token ? await prisma.authToken.findUnique({ where: { tokenHash: sha256(searchParams.token) } }) : null;
  if (t && t.purpose === 'VERIFY_EMAIL' && !t.usedAt && t.expiresAt > new Date()) { await prisma.$transaction([prisma.user.update({ where: { id: t.userId }, data: { emailVerifiedAt: new Date() } }), prisma.authToken.update({ where: { id: t.id }, data: { usedAt: new Date() } })]); state = 'ok'; }
  return (<div className="min-h-screen grid place-items-center p-6"><div className="card p-8 max-w-md text-center"><h1 className="text-xl font-semibold">{state === 'ok' ? 'Email verified' : 'Verification link invalid or expired'}</h1><Link href="/login" className="btn btn-primary mt-4">Go to login</Link></div></div>);
}
