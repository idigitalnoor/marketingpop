import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';
import { Mascot } from '../characters/Mascot';
import { RevealHeadline, Reveal } from '../ui/Motion';
import { PopButton } from '../ui/PopButton';

/** Final scene: POP climbs onto the CTA and cheers when you hover it. */
export function FinalCTA() {
  const ref = useRef<HTMLElement>(null);
  const [hype, setHype] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const popY = useTransform(scrollYProgress, [0.3, 0.85], [160, 0]);
  const popR = useTransform(scrollYProgress, [0.3, 0.85], [-25, 0]);

  return (
    <section ref={ref} aria-labelledby="final-title" className="relative overflow-hidden bg-[#FFFBE3] px-5 pb-24 pt-28 text-navy md:px-10 md:pb-32 md:pt-36">
      <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full" style={{ background: 'radial-gradient(circle at 35% 30%, #ff7fab, #ED0E5F 65%)', boxShadow: 'inset 0 -30px 50px rgba(0,0,0,.12), 0 40px 70px -30px rgba(237,14,95,.6)' }} aria-hidden />
      <div className="pointer-events-none absolute -right-16 bottom-10 h-56 w-56 rotate-12 rounded-[56px]" style={{ background: 'radial-gradient(circle at 35% 30%, #c4f1fa, #6ED4ED 65%)', boxShadow: 'inset 0 -24px 40px rgba(0,0,0,.08), 0 40px 70px -30px rgba(58,159,184,.6)' }} aria-hidden />
      <div className="relative mx-auto flex max-w-[1200px] flex-col items-center text-center">
        <RevealHeadline lines={['YOUR NEXT BIG IDEA', 'IS ONE POP AWAY.']} className="text-depth text-[13vw] md:text-[8vw] xl:text-[124px]" lineClassName={(i) => (i === 1 ? 'text-pink text-depth-pink' : '')} />
        <h2 id="final-title" className="sr-only">Your next big idea is one POP away.</h2>
        <Reveal delay={0.1}><p className="mt-6 max-w-xl text-lg font-medium text-navy/75 md:text-xl">You bring the business. We'll bring the ideas, creativity and a little madness.</p></Reveal>

        <div className="relative mt-44 md:mt-52" onPointerEnter={() => setHype(true)} onPointerLeave={() => setHype(false)} onFocus={() => setHype(true)} onBlur={() => setHype(false)}>
          <motion.div style={{ y: popY, rotate: popR }} className="pointer-events-none absolute -top-[150px] left-1/2 w-32 -translate-x-1/2 md:-top-[170px] md:w-36">
            <Mascot pose={hype ? 'cheer' : 'peek'} className="w-full" />
          </motion.div>
          <PopButton whatsapp variant="pink" size="lg" className="!px-10 !py-5 !text-lg">START A PROJECT</PopButton>
        </div>
        <Reveal delay={0.2}><p className="mt-8 font-ui text-sm font-semibold uppercase tracking-[0.3em] text-navy/60">LET'S MAKE YOUR BRAND UNMISSABLE.</p></Reveal>
      </div>
    </section>
  );
}
