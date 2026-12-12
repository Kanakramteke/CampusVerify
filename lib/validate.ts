import { MAX_FILE } from './constants';
const ALLOWED: Record<string, string[]> = { 'application/pdf': ['pdf'], 'image/jpeg': ['jpg', 'jpeg'], 'image/png': ['png'] };
export function sniff(buf: Buffer): string | null {
  if (buf.subarray(0, 4).toString('latin1') === '%PDF') return 'application/pdf';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'image/png';
  return null;
}
export function checkUpload(name: string, size: number, buf: Buffer): { ok: true; mime: string; ext: string } | { ok: false; message: string } {
  if (size <= 0) return { ok: false, message: 'The file is empty.' };
  if (size > MAX_FILE) return { ok: false, message: 'File is too large (max 5 MB).' };
  const mime = sniff(buf);
  if (!mime) return { ok: false, message: 'Invalid file type. Only PDF, JPG or PNG are accepted.' };
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (!ALLOWED[mime].includes(ext)) return { ok: false, message: 'File extension does not match its content.' };
  return { ok: true, mime, ext: ALLOWED[mime][0] };
}
