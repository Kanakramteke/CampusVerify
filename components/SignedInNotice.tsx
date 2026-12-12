import Link from 'next/link';
import { logout } from '@/lib/actions/auth';
import { homeFor } from '@/lib/auth';
export function SignedInNotice({ user }: { user: { fullName: string; role: string } }) {
  return (
    <div className="text-sm bg-soft border border-mute rounded p-3 mb-4">
      <p>You are already signed in as <b>{user.fullName}</b> ({user.role.toLowerCase()}).</p>
      <div className="flex gap-2 mt-2"><Link href={homeFor(user.role)} className="btn btn-secondary py-1">Go to dashboard</Link>
        <form action={logout}><button className="btn btn-secondary py-1">Sign out</button></form></div>
      <p className="text-xs text-slate2 mt-2">Or continue below to use a different account.</p>
    </div>
  );
}
