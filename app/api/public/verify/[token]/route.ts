import { NextResponse } from 'next/server';
import { verifyQr } from '@/lib/verify';
export async function GET(_: Request, { params }: { params: { token: string } }) { return NextResponse.json(await verifyQr(params.token)); }
