import { requireUser } from '@/lib/auth';
import { requireStudent } from '@/components/panels';
import { PageHeader } from '@/components/ui';
import { PrintButton } from '@/components/PrintButton';
import { fmtDate } from '@/lib/utils';
import { ordinal } from '@/lib/constants';
export const dynamic = 'force-dynamic';
const COLLEGE = 'St. Vincent Pallotti College of Engineering & Technology';
export default async function Page() {
  const u = await requireUser('STUDENT'); const s = await requireStudent(u.id); const id = s.digitalId;
  if (!id || s.application!.status !== 'VERIFIED' && id.status === 'ACTIVE') return (<><PageHeader title="Digital student ID" /><div className="card p-10 text-center"><p className="font-medium">Your ID is locked</p><p className="text-sm text-slate2 mt-1">It is issued after your documents are reviewed by your class teacher and approved by the admin.</p></div></>);
  const photoDoc = s.application!.documents.find((d) => d.type === 'Passport-size photograph'); const photoV = photoDoc?.versions[0];
  const rows: [string, string][] = [['Student ID', id.publicId], ['Enrollment No.', s.enrollmentNo], ['Department', s.department.name], ['Course', s.course.name], ['Year / Sem', `${ordinal(s.academicYear)} Year / Sem ${s.semester}`], ['Session', s.session.name]];
  return (<><PageHeader title="Digital student ID"><div className="id-actions"><span className={`id-pill border ${id.status === 'ACTIVE' ? 'bg-ink text-white border-ink' : 'bg-white text-ink border-ink border-dashed'}`}>{id.status.charAt(0) + id.status.slice(1).toLowerCase()}</span><PrintButton /></div></PageHeader>
    {id.status !== 'ACTIVE' && <p className="card p-3 mb-4 text-sm">This ID is {id.status.toLowerCase()}{id.reason ? `: ${id.reason}` : ''}.</p>}
    <div className="id-card w-full max-w-[640px] mx-auto aspect-[1.586/1] rounded-2xl overflow-hidden border border-mute bg-white shadow-lg relative flex flex-col">
      <div className="relative h-[36%] bg-ink text-white overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/campus-building.png" alt="College campus building" className="absolute inset-0 h-full w-full object-cover object-[50%_40%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/70 to-transparent" />
        <div className="relative h-full flex items-center gap-3 px-4 sm:px-5 max-w-[72%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo/college-emblem.png" alt="College emblem" className="h-[70%] aspect-square rounded-full bg-white object-contain" />
          <div><p className="text-[10px] sm:text-xs uppercase tracking-wider text-mute">Student Identity Card</p><p className="font-bold leading-tight text-[11px] sm:text-sm">{COLLEGE}</p><p className="text-[9px] sm:text-[11px] text-mute">Nagpur</p></div>
        </div>
      </div>
      <div className="flex-1 flex gap-3 px-4 sm:px-5 pb-3 min-h-0">
        <div className="flex-1 pt-2 sm:pt-3 min-w-0"><p className="text-sm sm:text-xl font-bold text-ink truncate">{u.fullName}</p>
          <dl className="mt-1 sm:mt-2 grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5 text-[9px] sm:text-xs">{rows.map(([k, v]) => (<div key={k} className="contents"><dt className="text-slate2">{k}</dt><dd className="font-semibold text-ink truncate">: {v}</dd></div>))}</dl></div>
        <div className="w-[21%] pt-2 flex flex-col items-center shrink-0 min-h-0">
          <div className="w-full aspect-[3/4] rounded-lg overflow-hidden border border-mute bg-soft shadow grid place-items-center">
            {photoV ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={`/api/files/${photoV.id}`} alt={`Photo of ${u.fullName}`} className="h-full w-full object-cover object-top" /> : <span className="text-[10px] text-slate2 text-center px-1">Photo not available</span>}
          </div>
          <div className="mt-auto w-full text-center pt-1">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/images/authorized-signature.png" alt="Authorized signature" className="h-7 sm:h-11 mx-auto object-contain" /><p className="text-[8px] sm:text-[10px] text-slate2 border-t border-mute pt-0.5">Authorized Signatory · Issued {fmtDate(id.issuedAt)}</p></div>
        </div>
      </div>
    </div></>);
}
