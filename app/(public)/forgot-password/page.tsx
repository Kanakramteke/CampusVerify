import { SiteHeader } from '@/components/SiteHeader';
import Link from 'next/link';
import { forgotPassword } from '@/lib/actions/auth';
import { ActionForm } from '@/components/ActionForm';
import { Field } from '@/components/ui';
export default function Page() {
  return (<div className="min-h-screen page-bg"><SiteHeader cta="login" /><div className="grid place-items-center p-6 pt-16"><div className="card p-8 w-full max-w-md"><h1 className="text-xl font-semibold mb-1">Forgot password</h1><p className="text-sm text-slate2 mb-5">Enter your email and we'll send a reset link.</p>
    <ActionForm action={forgotPassword} submitLabel="Send reset link" className="space-y-4"><Field label="Email" name="email" type="email" /></ActionForm><p className="text-xs mt-4"><Link className="underline" href="/login">Back to login</Link></p></div></div></div>);
}