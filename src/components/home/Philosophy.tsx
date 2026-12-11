import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';
import { Mascot, type Pose } from '../characters/Mascot';

const STAGES = ['IDEAS', 'ATTENTION', 'ENGAGEMENT', 'GROWTH'] as const;
/** Barely-there tints of yellow, sky and pink keep the page white. */
const BG = ['#FFFFFF', '#FFFBE3', '#EFFAFD', '#FFF1F6'];
const ACCENT = ['#1E2A36', '#C9A800', '#2FA6C4', '#ED0E5F'];
const POSES: Pose[] = ['think', 'lean', 'cheer', 'jump'];

/** Scroll-pinned statement: each stage lights up in turn with its own transforming object. */
export function Philosophy() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [stage, setStage] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setStage(Math.min(3, Math.max(0, Math.floor(v * 4.2 - 0.1)))));
  const fill = useTransform(scrollYProgress, [0.05, 0.9], ['0%', '100%']);

  return (
    <motion.section ref={ref} animate={{ backgroundColor: BG[stage] }} transition={{ duration: 0.6 }} className="relative h-[420vh]" aria-labelledby="philo-title">
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-5 md:px-10">
        <h2 id="philo-title" className="text-depth text-center font-display text-[11vw] text-navy md:text-[6.6vw]">
          GOOD IDEAS DESERVE <span className="brush">TO BE SEEN.</span>
        </h2>

        <div className="relative my-6 flex h-[32vh] w-full max-w-2xl items-center justify-center md:my-8 md:h-[36vh]" aria-hidden>
          <AnimatePresence mode="popLayout">
            <motion.div key={stage} initial={{ scale: 0.4, rotate: -40, opacity: 0, y: 30 }} animate={{ scale: 1, rotate: 0, opacity: 1, y: 0 }} exit={{ scale: 0.4, rotate: 40, opacity: 0, y: -30 }}
              transition={{ type: 'spring', stiffness: 200, damping: 17 }} className="absolute">
              <StageObject i={stage} />
            </motion.div>
          </AnimatePresence>
          <div className="absolute bottom-0 right-[4%] w-24 md:w-32"><Mascot pose={POSES[stage]} className="w-full" /></div>
        </div>

        <ol className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 md:gap-x-5" aria-label="Ideas, attention, engagement, growth">
          {STAGES.map((w, i) => (
            <li key={w} className="flex items-center gap-3 md:gap-5">
              <motion.span animate={{ opacity: i <= stage ? 1 : 0.15, y: i <= stage ? 0 : 14, scale: i === stage ? 1.08 : 1, color: i === stage ? ACCENT[stage] : '#1E2A36' }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }} className="font-display text-[9vw] md:text-[5vw]">{w}</motion.span>
              {i < 3 && <motion.span animate={{ opacity: i < stage ? 0.8 : 0.12, x: i < stage ? 0 : -8 }} className="font-display text-[7vw] text-navy md:text-[3.4vw]">→</motion.span>}
            </li>
          ))}
        </ol>
        <div className="mt-8 h-2.5 w-56 overflow-hidden rounded-full bg-navy/[0.07] shadow-inner" aria-hidden><motion.div style={{ width: fill }} className="h-full rounded-full bg-pink" /></div>
      </div>
    </motion.section>
  );
}

const card = 'shadow-[inset_0_3px_0_rgba(255,255,255,.7),inset_0_-14px_24px_rgba(30,42,54,.08),0_30px_50px_-24px_rgba(30,42,54,.4)]';
function StageObject({ i }: { i: number }) {
  if (i === 0)
    return (
      <div className="relative">
        <div className={`h-40 w-40 rounded-full bg-yellow md:h-48 md:w-48 ${card}`} style={{ background: 'radial-gradient(circle at 35% 30%, #fff7b0, #FFE31E 60%)' }} />
        <div className={`absolute left-1/2 top-[90%] h-10 w-20 -translate-x-1/2 rounded-b-2xl bg-navy ${card}`} />
        {[0, 1, 2, 3, 4].map((k) => (
          <motion.span key={k} className="absolute left-1/2 top-1/2 h-2.5 w-9 origin-left rounded-full bg-yellow" style={{ rotate: -160 + k * 35 }} animate={{ x: [100, 116, 100] }} transition={{ repeat: Infinity, duration: 1.4, delay: k * 0.1 }} />
        ))}
      </div>
    );
  if (i === 1)
    return (
      <div className="relative flex items-center justify-center">
        {[1, 2, 3].map((k) => <span key={k} className="absolute rounded-full border-[3px] border-sky/60" style={{ width: 120 + k * 50, height: 120 + k * 50, animation: `ring 2.2s ${k * 0.4}s ease-out infinite` }} />)}
        <div className={`flex h-28 w-52 items-center justify-center rounded-[100%] bg-white md:h-32 md:w-56 ${card}`}>
          <motion.div className="h-20 w-20 rounded-full" style={{ background: 'radial-gradient(circle at 35% 30%, #9be4f4, #6ED4ED 60%, #3a9fb8)' }} animate={{ x: [-20, 20, -20] }} transition={{ repeat: Infinity, duration: 2.2 }}>
            <div className="ml-6 mt-6 h-8 w-8 rounded-full bg-navy"><div className="ml-1.5 mt-1.5 h-2.5 w-2.5 rounded-full bg-white" /></div>
          </motion.div>
        </div>
      </div>
    );
  if (i === 2)
    return (
      <div className="relative h-48 w-72">
        <motion.div className={`absolute left-0 top-0 rounded-3xl rounded-bl-md bg-white px-6 py-4 font-display text-4xl text-navy ${card}`} animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2 }}>HEY!</motion.div>
        <motion.div className={`absolute bottom-0 right-0 rounded-3xl rounded-br-md bg-sky px-6 py-4 font-display text-4xl text-navy ${card}`} animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2, delay: 0.4 }}>♥ ♥ ♥</motion.div>
      </div>
    );
  return (
    <div className="flex items-end gap-3">
      {[60, 100, 150, 210].map((h, k) => (
        <motion.div key={k} className={`w-12 rounded-t-2xl rounded-b-md ${card}`} style={{ background: k === 3 ? '#ED0E5F' : '#fff' }} initial={{ height: 0 }} animate={{ height: h }} transition={{ delay: k * 0.1, type: 'spring' }} />
      ))}
    </div>
  );
}
