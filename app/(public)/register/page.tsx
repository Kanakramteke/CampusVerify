import { getSession } from '@/lib/auth';
import { SignedInNotice } from '@/components/SignedInNotice';
import { SiteHeader } from '@/components/SiteHeader';
import { CreateAccountForm } from '@/components/CreateAccountForm';
import { CampusSilhouette } from '@/components/Illustrations';
import { FadeIn } from '@/components/Motion';
export const dynamic = 'force-dynamic';
export default async function Register() {
  const u = await getSession();
  return (
    <div className="min-h-screen flex flex-col"><SiteHeader cta="register" />
      <div className="flex-1 grid md:grid-cols-[1fr_1.1fr]">
        <div className="relative bg-ink text-white p-10 md:p-14 flex flex-col justify-end overflow-hidden min-h-[260px]"><CampusSilhouette className="absolute inset-x-0 top-6 w-full opacity-30" /><div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
          <div className="relative"><h1 className="text-4xl font-bold text-white">Join CampusVerify!</h1><p className="text-mute mt-3 max-w-xs">Create your account and begin your digital campus journey.</p><p className="script text-2xl mt-10 text-white/90">Verify. Validate. Empower.</p></div></div>
        <div className="grid place-items-center p-6 md:p-10"><FadeIn className="w-full max-w-md"><div className="card p-7 shadow-md">
          <h2 className="text-xl font-bold text-center">Create Your CampusVerify Account</h2><p className="text-sm text-slate2 text-center mb-5">Enter your details to get started.</p>
          {u && <SignedInNotice user={u} />}<CreateAccountForm /></div></FadeIn></div>
      </div></div>
  );
}
