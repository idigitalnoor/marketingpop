import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { lazy, Suspense, useRef, useState } from 'react';
import { Bubble, Mascot, type Pose } from '../characters/Mascot';
import { RevealHeadline } from '../ui/Motion';
import { PopButton } from '../ui/PopButton';
import { scrollToId } from '../ui/SmoothScroll';

const HeroScene = lazy(() => import('../three/Scenes').then((m) => ({ default: m.HeroScene })));

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [pose, setPose] = useState<Pose>('cool');
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const bigX = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const popY = useTransform(scrollYProgress, [0, 1], ['0%', '55%']);
  const popScale = useTransform(scrollYProgress, [0, 1], [1, 0.7]);
  const popRotate = useTransform(scrollYProgress, [0, 1], [0, -18]);

  const poke = () => { setPose('jump'); window.setTimeout(() => setPose('cool'), 2200); };

  return (
    <section ref={ref} className="relative isolate min-h-[100svh] overflow-hidden bg-white">
      <div className="aura -left-24 top-24 h-[420px] w-[420px] bg-sky" aria-hidden />
      <div className="aura right-[6%] top-[18%] h-[460px] w-[460px] bg-pink !opacity-20" aria-hidden />
      <div className="aura bottom-0 right-[30%] h-[320px] w-[320px] bg-yellow !opacity-30" aria-hidden />
      <div className="grid-soft pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" aria-hidden />

      {/* Main statement — huge, cropped, sitting behind the scene */}
      <motion.div style={{ x: bigX, willChange: 'transform' }} className="pointer-events-none absolute bottom-[3%] left-0 z-0 whitespace-nowrap font-display text-[22vw] leading-none text-navy/[0.04] md:bottom-[-2%] md:text-[13vw]" aria-hidden>
        MAKE YOUR BRAND THE MAIN CHARACTER.
      </motion.div>

      {/* 3D stage */}
      <div className="absolute inset-x-0 top-[70px] z-10 h-[50%] lg:inset-y-0 lg:left-[40%] lg:right-0 lg:top-0 lg:h-full">
        <Suspense fallback={null}><HeroScene className="h-full w-full" /></Suspense>
        {/* POP stands on the pedestal */}
        <motion.div style={{ y: popY, scale: popScale, rotate: popRotate, willChange: 'transform' }}
          className="absolute left-1/2 top-[50%] z-20 w-[min(46vw,230px)] -translate-x-1/2 -translate-y-[62%] lg:left-[65%] lg:top-[52%] lg:w-[min(21vw,310px)]">
          <motion.button onClick={poke} aria-label="Poke POP" data-cursor="object" data-cursor-label="Poke" className="block w-full rounded-full"
            initial={{ opacity: 0, y: 60, scale: 0.7 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.5, type: 'spring', stiffness: 120, damping: 14 }}>
            <Mascot pose={pose} className="w-full" alt="POP, the MarketingPop flame mascot, adjusting their sunglasses" />
          </motion.button>
          <div className="absolute -top-[14%] left-[10%] hidden lg:block">
            <Bubble className="whitespace-nowrap">{pose === 'jump' ? 'Hehe! Again?' : "Hi, I'm POP! 👋 Poke me."}</Bubble>
          </div>
        </motion.div>
      </div>

      {/* Copy */}
      <motion.div style={{ y: textY, willChange: 'transform' }} className="pointer-events-none relative z-20 mx-auto flex min-h-[100svh] max-w-[1400px] flex-col justify-end px-5 pb-14 pt-[58svh] md:px-10 lg:justify-center lg:pb-24 lg:pt-32">
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass mb-6 inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 font-ui text-[11px] font-semibold uppercase tracking-[0.22em] text-navy/70">
          <span className="h-2 w-2 animate-pulse rounded-full bg-pink" /> Welcome to the MarketingPop universe
        </motion.p>
        <RevealHeadline as="h1" immediate delay={0.35}
          lines={['YOUR BUSINESS IS GOOD.', 'YOUR MARKETING', 'SHOULD SHOW IT.']}
          className="text-depth max-w-[11ch] text-[14vw] text-navy sm:text-[11vw] lg:max-w-none lg:text-[5.6vw] xl:text-[88px]"
          lineClassName={(i) => (i === 2 ? 'text-pink text-depth-pink' : '')} />
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.7 }} className="mt-6 max-w-md text-base text-navy/70 md:text-lg">
          We turn ideas into attention, attention into engagement, and engagement into business growth.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25, duration: 0.7 }} className="pointer-events-auto mt-8 flex flex-wrap gap-3">
          <PopButton variant="white" size="lg" onClick={() => scrollToId('services')} icon={<ArrowDown size={18} />}>EXPLORE OUR WORLD</PopButton>
          <PopButton variant="pink" size="lg" whatsapp>START A PROJECT</PopButton>
        </motion.div>
      </motion.div>

      <div className="absolute bottom-5 right-5 z-20 hidden items-center gap-2 font-ui text-[11px] font-semibold uppercase tracking-[0.25em] text-navy/40 md:flex" aria-hidden>
        Scroll <span className="block h-8 w-[2px] overflow-hidden rounded bg-navy/10"><motion.span className="block h-3 w-full bg-pink" animate={{ y: [-12, 32] }} transition={{ repeat: Infinity, duration: 1.4 }} /></span>
      </div>
    </section>
  );
}
