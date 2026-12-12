import { format } from 'date-fns';
export const fmt = (d?: Date | null) => (d ? format(d, 'dd MMM yyyy, HH:mm') : '—');
export const fmtDate = (d?: Date | null) => (d ? format(d, 'dd MMM yyyy') : '—');
export const ok = (message: string) => ({ ok: true as const, message });
export const fail = (message: string) => ({ ok: false as const, message });
export type Result = { ok: boolean; message: string } | void;
export const str = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();
