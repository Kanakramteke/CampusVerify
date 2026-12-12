import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Role } from '@prisma/client';
import { prisma } from './db';
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-only-secret-change-me-0123456789');
export const COOKIE = 'kys_session';
export const homeFor = (r: Role | string) => (r === 'STUDENT' ? '/student/dashboard' : r === 'TEACHER' ? '/teacher/dashboard' : '/admin/dashboard');
export async function createSession(uid: string, role: Role) {
  const t = await new SignJWT({ uid, role }).setProtectedHeader({ alg: 'HS256' }).setExpirationTime('7d').sign(secret());
  cookies().set(COOKIE, t, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 7 });
}
export async function getSession() {
  const t = cookies().get(COOKIE)?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, secret());
    const u = await prisma.user.findUnique({ where: { id: payload.uid as string } });
    return u && u.status === 'ACTIVE' ? u : null;
  } catch { return null; }
}
export async function requireUser(role?: Role) {
  const u = await getSession();
  if (!u) redirect('/login');
  if (role && u.role !== role) redirect(homeFor(u.role));
  return u;
}
export const clearSession = () => cookies().delete(COOKIE);
export async function verifyToken(t: string) { try { return (await jwtVerify(t, secret())).payload; } catch { return null; } }
