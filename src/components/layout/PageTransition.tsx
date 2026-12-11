import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { useReducedMotion } from '../../lib/hooks';

const BARS = ['#6ED4ED', '#ED0E5F', '#FFFFFF'];

/** Short three-stripe wipe between pages (~0.5s each way). */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  if (reduced) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div initial="in" animate="idle" exit="out">
      {BARS.map((c, i) => (
        <motion.div
          key={c}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[60] rounded-b-[40px] shadow-[0_20px_60px_-20px_rgba(30,42,54,.35)]"
          style={{ background: c, transformOrigin: 'top' }}
          variants={{
            in: { scaleY: 1 },
            idle: { scaleY: 0, transition: { duration: 0.42, delay: i * 0.06, ease: [0.7, 0, 0.3, 1] } },
            out: { scaleY: 1, transformOrigin: 'bottom', transition: { duration: 0.32, delay: (2 - i) * 0.05, ease: [0.7, 0, 0.3, 1] } },
          }}
        />
      ))}
      <motion.div variants={{ in: { opacity: 0 }, idle: { opacity: 1, transition: { duration: 0.3, delay: 0.15 } }, out: { opacity: 1 } }}>{children}</motion.div>
    </motion.div>
  );
}
