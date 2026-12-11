import { motion, useInView, type TargetAndTransition, type Transition } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';
import { registerFollower, useReducedMotion } from '../../lib/hooks';

const SRC = `${import.meta.env.BASE_URL}brand/mascot.webp`;

/**
 * POP — the MarketingPop flame mascot.
 * One cut-out render, staged into different poses with 3D rotation, squash-and-stretch,
 * mirroring and motion. `follow` makes POP turn toward the pointer.
 */
export type Pose =
  | 'cool'    // idle: adjusting the shades, gentle float
  | 'lean'    // leaning in, curious
  | 'tilt'    // head tilt the other way (mirrored)
  | 'peek'    // rises from behind an edge
  | 'jump'    // excited hop with squash & stretch
  | 'cheer'   // fast happy bounce
  | 'think'   // slow sway, pondering
  | 'scan'    // side-to-side search
  | 'point';  // leans toward the right as if pointing at something

const POSES: Record<Pose, { flip?: boolean; base: TargetAndTransition; loop?: TargetAndTransition; t?: Transition }> = {
  cool: { base: { rotate: 0 }, loop: { y: [0, -10, 0], rotate: [0, -1.5, 0] }, t: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' } },
  lean: { base: { rotate: 12 }, loop: { y: [0, -6, 0] }, t: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } },
  tilt: { flip: true, base: { rotate: 10 }, loop: { y: [0, -8, 0], rotate: [10, 6, 10] }, t: { duration: 3.8, repeat: Infinity, ease: 'easeInOut' } },
  peek: { base: { rotate: -6 }, loop: { y: ['18%', '0%', '0%', '18%'], rotate: [-6, -2, 4, -6] }, t: { duration: 5, repeat: Infinity, ease: 'easeInOut', times: [0, 0.25, 0.75, 1] } },
  jump: { base: {}, loop: { y: [0, -46, 0, 0], scaleY: [1, 1.08, 0.9, 1], scaleX: [1, 0.94, 1.08, 1] }, t: { duration: 1.1, repeat: Infinity, ease: 'easeInOut', times: [0, 0.4, 0.8, 1] } },
  cheer: { base: {}, loop: { y: [0, -22, 0], rotate: [-6, 6, -6] }, t: { duration: 0.55, repeat: Infinity, ease: 'easeInOut' } },
  think: { flip: true, base: { rotate: -6 }, loop: { rotate: [-6, 4, -6] }, t: { duration: 4, repeat: Infinity, ease: 'easeInOut' } },
  scan: { base: {}, loop: { x: [-18, 18, -18], rotate: [-8, 8, -8] }, t: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } },
  point: { flip: true, base: { rotate: 14 }, loop: { x: [0, 8, 0] }, t: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } },
};

export function Mascot({
  pose = 'cool',
  className = 'w-40',
  follow = true,
  shadow = true,
  alt = '',
  children,
}: {
  pose?: Pose;
  className?: string;
  follow?: boolean;
  shadow?: boolean;
  alt?: string;
  children?: ReactNode;
}) {
  const reduced = useReducedMotion();
  const p = POSES[pose];
  const box = useRef<HTMLDivElement>(null);
  const turn = useRef<HTMLDivElement>(null);
  // Only animate while on screen — off-screen mascots cost nothing.
  const inView = useInView(box, { margin: '100px' });
  const live = inView && !reduced && !!p.loop;
  useEffect(() => (follow && !reduced && turn.current ? registerFollower(turn.current) : undefined), [follow, reduced, pose]); // pose remounts the inner node
  return (
    <div ref={box} className={`relative select-none ${className}`} style={{ perspective: 800 }} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
      <motion.div
        key={pose /* restart cleanly on pose change instead of interrupting a keyframe loop */}
        className="relative origin-bottom"
        initial={p.base}
        animate={live ? { ...p.base, ...p.loop } : p.base}
        transition={live ? p.t : { duration: 0.3 }}
      >
        <div
          ref={turn}
          className="transition-transform duration-300 ease-out"
        >
          <img src={SRC} alt="" draggable={false} width={618} height={684} className="block h-auto w-full drop-shadow-[0_18px_22px_rgba(237,14,95,0.22)]" style={p.flip ? { transform: 'scaleX(-1)' } : undefined} />
        </div>
      </motion.div>
      {shadow && (
        <div className="absolute -bottom-[4%] left-[18%] h-[7%] w-[64%] rounded-[50%] bg-navy/30 blur-md" style={{ animation: live ? 'shadow-breathe 4.5s ease-in-out infinite' : undefined }} />
      )}
      {children}
    </div>
  );
}

/** Speech bubble that pairs with the mascot. */
export function Bubble({ children, className = '', side = 'left' }: { children: ReactNode; className?: string; side?: 'left' | 'right' }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className={`glass rounded-2xl px-4 py-2.5 font-ui text-sm font-semibold text-navy ${side === 'left' ? 'rounded-bl-md' : 'rounded-br-md'} ${className}`}
    >
      {children}
    </motion.div>
  );
}
