import { createHash, createHmac, randomBytes } from 'crypto';
export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
export const randomToken = () => randomBytes(32).toString('base64url');
const sec = () => process.env.AUTH_SECRET || 'dev-only-secret-change-me-0123456789';
/** Opaque QR token derived from server secret; only its hash is stored. */
export const qrToken = (publicId: string, version: number) => createHmac('sha256', sec()).update(`${publicId}:${version}`).digest('base64url');
export const newPublicId = () => 'KYS-' + randomBytes(5).toString('hex').toUpperCase();
