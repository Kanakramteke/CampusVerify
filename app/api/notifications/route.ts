import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';
export async function GET() {
  const u = await getSession(); if (!u) return NextResponse.json({ error: 'Unauthenticated' }, { status: 401 });
  return NextResponse.json(await prisma.notification.findMany({ where: { userId: u.id }, orderBy: { createdAt: 'desc' }, take: 50 }));
}
