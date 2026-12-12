'use client';
import { useRef, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
type R = { ok: boolean; message: string } | void;
export function ActionForm({ action, children, submitLabel = 'Save', className = '', resetOnSuccess = false, variant = 'primary', confirmText }: { action: (fd: FormData) => Promise<R>; children?: React.ReactNode; submitLabel?: string; className?: string; resetOnSuccess?: boolean; variant?: 'primary' | 'secondary' | 'danger'; confirmText?: string }) {
  const [pending, start] = useTransition(); const router = useRouter(); const ref = useRef<HTMLFormElement>(null);
  return (
    <form ref={ref} className={className} onSubmit={(e) => {
      e.preventDefault(); if (confirmText && !window.confirm(confirmText)) return;
      const fd = new FormData(e.currentTarget);
      start(async () => { const r = await action(fd); if (r) { r.ok ? toast.success(r.message) : toast.error(r.message); if (r.ok) { if (resetOnSuccess) ref.current?.reset(); router.refresh(); } } });
    }}>
      {children}
      <button className={`btn btn-${variant}`} disabled={pending}>{pending ? 'Working…' : submitLabel}</button>
    </form>
  );
}
