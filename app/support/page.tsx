import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { ActionForm } from '@/components/ActionForm';
import { submitSupport } from '@/lib/actions/common';
import { Field, Logo } from '@/components/ui';
const FAQ = [['Which documents do I need?', 'A passport-size photograph, college admission letter/ID, previous marksheet and address proof (PDF, JPG or PNG, max 5 MB).'], ['Who reviews my documents?', 'The class teacher of your department, year and session reviews them first; the admin then makes the final decision.'], ['What does “Needs correction” mean?', 'Your teacher left a remark on a document. Open Documents, replace only that file and resubmit.'], ['When do I get my digital ID?', 'After the admin approves your application. It appears on the Digital ID page with a QR code.'], ['Is my data public?', 'No. QR verification shows only name, institution, department, program and ID status.']];
export default async function Page({ searchParams }: { searchParams: { q?: string } }) {
  const u = await getSession(); const q = searchParams.q?.toLowerCase(); const list = FAQ.filter(([a, b]) => !q || (a + b).toLowerCase().includes(q));
  return (<div className="min-h-screen"><header className="bg-white border-b border-mute/60 px-6 py-3 flex justify-between"><Logo /><Link href={u ? `/${u.role.toLowerCase()}/dashboard` : '/login'} className="btn btn-secondary">{u ? 'Dashboard' : 'Login'}</Link></header>
    <div className="max-w-3xl mx-auto p-6 space-y-6"><h1 className="text-2xl font-semibold">Help & support</h1><form><input name="q" defaultValue={searchParams.q} placeholder="Search FAQs" className="input" /></form>
      <div className="space-y-2">{list.length === 0 && <p className="text-sm text-slate2">No FAQs match.</p>}{list.map(([a, b]) => <details key={a} className="card p-4"><summary className="font-medium cursor-pointer">{a}</summary><p className="text-sm text-slate2 mt-2">{b}</p></details>)}</div>
      <ActionForm action={submitSupport} submitLabel="Send request" resetOnSuccess className="card p-5 space-y-3"><h2 className="font-semibold">Contact support</h2><Field label="Subject" name="subject" /><div><label className="label">Message *</label><textarea name="message" rows={4} required className="input" /></div></ActionForm></div></div>);
}
