import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useFinePointer, useReducedMotion } from '../../lib/hooks';

type Mode = 'default' | 'link' | 'pop' | 'object' | 'text';

/**
 * Custom desktop cursor: a dot that follows exactly + a ring that lags.
 * Expands over links/buttons, turns into a "spin" reticle over [data-cursor="object"].
 * Only mounts on fine pointers; native cursor returns for text inputs.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 380, damping: 30, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 380, damping: 30, mass: 0.6 });
  const [mode, setMode] = useState<Mode>('default');
  const [label, setLabel] = useState('');
  const [down, setDown] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!fine) return;
    document.documentElement.classList.add('has-cursor');
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const t = (e.target as Element)?.closest?.('[data-cursor], a, button, input, textarea, select, label, [role="button"]');
      if (!t) { setMode('default'); setLabel(''); return; }
      const tag = t.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') { setMode('text'); setLabel(''); return; }
      const dc = t.getAttribute('data-cursor');
      setLabel(t.getAttribute('data-cursor-label') ?? '');
      setMode(dc === 'object' ? 'object' : dc === 'pop' ? 'pop' : 'link');
    };
    const leave = () => setVisible(false);
    const d = () => setDown(true);
    const u = () => setDown(false);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', d);
    window.addEventListener('pointerup', u);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', d);
      window.removeEventListener('pointerup', u);
    };
  }, [fine, x, y]);

  if (!fine) return null;

  const ring = {
    default: { size: 34, bg: 'rgba(255,255,255,0)', border: '#1E2A36' },
    link: { size: 56, bg: 'rgba(255,227,30,0.75)', border: '#1E2A36' },
    pop: { size: 70, bg: 'rgba(237,14,95,0.25)', border: '#1E2A36' },
    object: { size: 86, bg: 'rgba(110,212,237,0.55)', border: '#1E2A36' },
    text: { size: 4, bg: 'rgba(0,0,0,0)', border: 'rgba(0,0,0,0)' },
  }[mode];

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[9999]" style={{ opacity: visible ? 1 : 0 }}>
      <motion.div
        className="absolute left-0 top-0 flex items-center justify-center rounded-full border-2 mix-blend-normal"
        style={{ x: reduced ? x : rx, y: reduced ? y : ry, translateX: '-50%', translateY: '-50%' }}
        animate={{ width: ring.size * (down ? 0.8 : 1), height: ring.size * (down ? 0.8 : 1), backgroundColor: ring.bg, borderColor: ring.border }}
        transition={{ type: 'spring', stiffness: 400, damping: 26 }}
      >
        {(mode === 'object' || label) && (
          <span className="font-ui text-[10px] font-bold uppercase tracking-widest text-navy">{label || 'Play'}</span>
        )}
      </motion.div>
      <motion.div
        className="absolute left-0 top-0 h-2 w-2 rounded-full bg-pink ring-2 ring-white shadow"
        style={{ x, y, translateX: '-50%', translateY: '-50%', opacity: mode === 'default' || mode === 'text' ? 1 : 0 }}
      />
    </div>
  );
}
