import Link from 'next/link';
import { verifyQr } from '@/lib/verify';
import { ShieldCheck, ShieldX } from 'lucide-react';
export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: { token: string } }) {
  const r = await verifyQr(params.token); const good = r.state === 'VALID';
  return (<div className="min-h-screen grid place-items-center p-6"><div className="card p-8 w-full max-w-md text-center">{good ? <ShieldCheck className="mx-auto" size={44} /> : <ShieldX className="mx-auto" size={44} />}
    <h1 className="text-xl font-semibold mt-3">{good ? 'Valid KYS student ID' : r.state === 'REVOKED' ? 'This ID has been revoked' : r.state === 'SUSPENDED' ? 'This ID is suspended' : r.state === 'EXPIRED' ? 'This ID has expired' : 'Invalid QR code'}</h1>
    {r.state === 'VALID' && <dl className="text-sm mt-4 text-left space-y-2">{([['Name', r.name], ['Institution', r.institution], ['Department', r.department], ['Program', r.program], ['Session', r.session], ['ID', r.idNumber], ['Status', 'Active']] as const).map(([k, v]) => <div key={k} className="flex justify-between border-b border-mute/40 pb-1"><dt className="text-slate2">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>}
    <Link href="/" className="underline text-xs block mt-5">KYS home</Link></div></div>);
}
