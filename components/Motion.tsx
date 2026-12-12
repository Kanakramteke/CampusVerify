'use client';
import { motion, useReducedMotion } from 'framer-motion';
export function FadeIn({ children, delay = 0, y = 14, className = '' }: { children: React.ReactNode; delay?: number; y?: number; className?: string }) {
  const r = useReducedMotion();
  return <motion.div className={className} initial={r ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.45, delay }}>{children}</motion.div>;
}
export function HoverCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const r = useReducedMotion();
  return <motion.div className={className} whileHover={r ? undefined : { y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>{children}</motion.div>;
}
export function Bar({ value }: { value: number }) {
  const r = useReducedMotion();
  return <div className="h-2 rounded bg-mute/40 overflow-hidden"><motion.div className="h-full bg-slate2" initial={r ? false : { width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 0.8 }} /></div>;
}
