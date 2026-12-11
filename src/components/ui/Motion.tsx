import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useRef, type ReactNode, type ElementType } from 'react';
import { useFinePointer, useReducedMotion } from '../../lib/hooks';

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Headline that enters word by word from below a mask.
 * `lines` keeps author line breaks; `hot` words get a colour on hover.
 */
export function RevealHeadline({
  lines,
  as: Tag = 'h2',
  className = '',
  lineClassName = '',
  delay = 0,
  hover = true,
  immediate = false,
}: {
  lines: string[];
  as?: ElementType;
  className?: string;
  lineClassName?: string | ((i: number) => string);
  delay?: number;
  hover?: boolean;
  immediate?: boolean;
}) {
  const reduced = useReducedMotion();
  let w = 0;
  return (
    <Tag className={`font-display ${className}`} aria-label={lines.join(' ')}>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className={`block ${typeof lineClassName === 'function' ? lineClassName(li) : lineClassName}`}>
          {line.split(' ').map((word, wi) => {
            const idx = w++;
            return (
              <span key={wi} className="inline-block overflow-hidden pb-[0.06em] align-top">
                <motion.span
                  className={`inline-block ${hover ? 'transition-colors duration-200 hover:text-pink' : ''}`}
                  initial={reduced ? false : { y: '110%', rotate: 6 }}
                  {...(immediate
                    ? { animate: { y: '0%', rotate: 0 } }
                    : { whileInView: { y: '0%', rotate: 0 }, viewport: { once: true, margin: '0px 0px -10% 0px' } })}
                  transition={{ duration: 0.8, ease: EASE, delay: delay + idx * 0.055 }}
                >
                  {word}
                  {wi < line.split(' ').length - 1 ? ' ' : ''}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}

/** Fade/slide in on scroll. */
export function Reveal({ children, delay = 0, y = 30, className = '' }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** 3D tilt that follows the pointer (desktop only). */
export function Tilt({ children, className = '', max = 12, ...rest }: { children: ReactNode; className?: string; max?: number } & Record<string, unknown>) {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [max, -max]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-max, max]), { stiffness: 200, damping: 18 });
  const on = fine && !reduced;
  return (
    <motion.div
      ref={ref}
      className={className}
      style={on ? { rotateX: rx, rotateY: ry, transformPerspective: 900, transformStyle: 'preserve-3d' } : undefined}
      onPointerMove={(e) => {
        if (!on || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Small uppercase label chip used as section kicker. */
export function Kicker({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border-2 border-current px-3 py-1 font-ui text-[11px] font-bold uppercase tracking-[0.2em] ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-pink" />
      {children}
    </span>
  );
}
