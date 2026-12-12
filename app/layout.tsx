import './globals.css';
import type { Metadata } from 'next';
import { Toaster } from 'sonner';
export const metadata: Metadata = { title: 'CampusVerify — Know Your Student', description: 'Student information and document verification platform.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}<Toaster position="top-right" richColors={false} toastOptions={{ style: { background: '#263238', color: '#fff' } }} /></body></html>);
}
