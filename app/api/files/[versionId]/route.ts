import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { readFile } from '@/lib/storage';
import { teacherCanSee } from '@/lib/scope';
export async function GET(req: Request, { params }: { params: { versionId: string } }) {
  const u = await getSession(); if (!u) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  const v = await prisma.documentVersion.findUnique({ where: { id: params.versionId }, include: { document: { include: { application: { include: { student: true } } } } } });
  if (!v) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const st = v.document.application.student;
  const allowed = u.role === 'ADMIN' || (u.role === 'STUDENT' && st.userId === u.id) || (u.role === 'TEACHER' && !!(await teacherCanSee(u.id, st.id)));
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const buf = await readFile(v.storageKey); const dl = new URL(req.url).searchParams.get('download');
    return new NextResponse(buf, { headers: { 'Content-Type': v.mimeType, 'Content-Disposition': `${dl ? 'attachment' : 'inline'}; filename="${v.originalFilename.replace(/[^\w.\- ]/g, '_')}"`, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store' } });
  } catch { return NextResponse.json({ error: 'File missing' }, { status: 404 }); }
}
