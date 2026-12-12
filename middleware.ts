import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-only-secret-change-me-0123456789');
export async function middleware(req: NextRequest) {
  const p = req.nextUrl.pathname; const t = req.cookies.get('kys_session')?.value;
  let role: string | null = null;
  if (t) { try { role = (await jwtVerify(t, secret())).payload.role as string; } catch { role = null; } }
  if (!role) return NextResponse.redirect(new URL('/login', req.url));
  const need = p.startsWith('/student') ? 'STUDENT' : p.startsWith('/teacher') ? 'TEACHER' : p.startsWith('/admin') ? 'ADMIN' : null;
  if (need && role !== need) return NextResponse.redirect(new URL('/login', req.url));
  return NextResponse.next();
}
export const config = { matcher: ['/student/:path*', '/teacher/:path*', '/admin/:path*', '/account/:path*'] };
