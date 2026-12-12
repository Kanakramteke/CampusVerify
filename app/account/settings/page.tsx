import { requireUser, homeFor } from '@/lib/auth';
import { Shell } from '@/components/Shell';
import { nav } from '@/components/panels';
import { ActionForm } from '@/components/ActionForm';
import { changePassword, savePrefs } from '@/lib/actions/common';
import { Field, PageHeader } from '@/components/ui';
export default async function Page() {
  const u = await requireUser(); const items = nav[u.role.toLowerCase() as 'student'];
  return (<Shell user={u} items={items}><PageHeader title="Account settings" sub={`Signed in as ${u.email} (${u.role.toLowerCase()}) · Home: ${homeFor(u.role)}`} />
    <div className="grid md:grid-cols-2 gap-6"><ActionForm action={savePrefs} className="card p-5 space-y-3"><h2 className="font-semibold">Account & notifications</h2><Field label="Name" name="fullName" defaultValue={u.fullName} readOnly={u.role === 'STUDENT'} /><label className="flex gap-2 text-sm"><input type="checkbox" name="emailNotifications" defaultChecked={u.emailNotifications} /> Email notifications (when configured)</label></ActionForm>
      <ActionForm action={changePassword} submitLabel="Change password" className="card p-5 space-y-3"><h2 className="font-semibold">Change password</h2><Field label="Current password" name="current" type="password" /><Field label="New password" name="newPassword" type="password" /><Field label="Confirm" name="confirm" type="password" /></ActionForm></div></Shell>);
}
