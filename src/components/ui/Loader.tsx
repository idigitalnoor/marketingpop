import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../lib/hooks';
import { LogoMark } from './Logo';

const MASCOT = `${import.meta.env.BASE_URL}brand/mascot.webp`;

/**
 * ~2s intro on white: M and P slide out from behind POP, collide with a POP burst,
 * and resolve into the official MP logo. Once per session; click or any key skips.
 */
export function Loader() {
  const reduced = useReducedMotion();
  const [show, setShow] = useState(() => !sessionStorage.getItem('mp-intro'));
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    if (!show) return;
    sessionStorage.setItem('mp-intro', '1');
    if (reduced) { const t = setTimeout(() => setShow(false), 500); return () => clearTimeout(t); }
    const t1 = setTimeout(() => setStage(1), 800);
    const t2 = setTimeout(() => setStage(2), 1150);
    const t3 = setTimeout(() => setShow(false), 2100);
    const skip = () => setShow(false);
    window.addEventListener('keydown', skip);
    return () => { [t1, t2, t3].forEach(clearTimeout); window.removeEventListener('keydown', skip); };
  }, [show, reduced]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[10000] flex items-center justify-center overflow-hidden bg-white"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.45, ease: [0.7, 0, 0.3, 1] }}
          onClick={() => setShow(false)}
          role="status"
          aria-label="Loading MarketingPop"
        >
          <div className="aura left-[20%] top-[25%] h-72 w-72 bg-pink" />
          <div className="aura bottom-[20%] right-[22%] h-72 w-72 bg-sky" />
          <div className="relative flex h-72 w-96 items-center justify-center">
            {stage < 2 && (
              <>
                <motion.span className="absolute z-10 font-display text-[150px] text-navy"
                  initial={{ x: 0, opacity: 0, scale: 0.6 }}
                  animate={stage === 0 ? { x: -96, opacity: 1, scale: 1, rotate: -8 } : { x: -40, rotate: 6 }}
                  transition={{ duration: stage === 0 ? 0.6 : 0.3, ease: stage === 0 ? [0.16, 1, 0.3, 1] : 'easeIn', delay: stage === 0 ? 0.15 : 0 }}>M</motion.span>
                <motion.span className="absolute z-10 font-display text-[150px] text-pink"
                  initial={{ x: 0, opacity: 0, scale: 0.6 }}
                  animate={stage === 0 ? { x: 96, opacity: 1, scale: 1, rotate: 8 } : { x: 40, rotate: -6 }}
                  transition={{ duration: stage === 0 ? 0.6 : 0.3, ease: stage === 0 ? [0.16, 1, 0.3, 1] : 'easeIn', delay: stage === 0 ? 0.2 : 0 }}>P</motion.span>
              </>
            )}
            {/* POP is the object the letters hide behind */}
            <motion.img src={MASCOT} alt="" className="absolute z-20 w-36 drop-shadow-[0_18px_24px_rgba(237,14,95,.3)]"
              initial={{ scale: 0.4, y: 30 }}
              animate={stage >= 1 ? { scale: [1, 1.2, 0], rotate: [0, -10, 20], y: -10 } : { scale: 1, y: 0 }}
              transition={{ duration: stage >= 1 ? 0.4 : 0.5, ease: 'backOut' }} />
            {stage === 2 && (
              <>
                {['#FFE31E', '#6ED4ED', '#ED0E5F'].map((c, i) => (
                  <motion.div key={c} className="absolute h-40 w-40 rounded-full border-[5px]" style={{ borderColor: c }}
                    initial={{ scale: 0.2, opacity: 0.9 }} animate={{ scale: 2.4 - i * 0.3, opacity: 0 }} transition={{ duration: 0.7, delay: i * 0.06 }} />
                ))}
                <motion.div className="relative z-20" initial={{ scale: 0.4, opacity: 0, rotate: -6 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 240, damping: 15 }}>
                  <LogoMark className="h-48" />
                </motion.div>
              </>
            )}
          </div>
          <span className="absolute bottom-8 font-ui text-[11px] uppercase tracking-[0.3em] text-navy/40">Click to skip</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
