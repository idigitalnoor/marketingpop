import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useInView } from 'framer-motion';
import { useLayoutEffect, useRef, useState } from 'react';
import { ACCENT_HEX, SERVICES, type Service } from '../../data/services';
import { useIsDesktop, useReducedMotion } from '../../lib/hooks';
import { SERVICE_VISUALS } from '../services/ServiceVisuals';
import { RevealHeadline, Reveal } from '../ui/Motion';
import { PopButton } from '../ui/PopButton';

/** Alternating soft backdrops — white and barely-there brand tints. */
const TINTS = ['bg-white', 'bg-[#F7FCFE]', 'bg-white', 'bg-[#FFF7FA]', 'bg-[#FBF8F5]'];

function World({ s, i }: { s: Service; i: number }) {
  const Visual = SERVICE_VISUALS[s.id];
  const hex = ACCENT_HEX[s.accent];
  const ref = useRef<HTMLElement>(null);
  // Freeze this world's looping animations while it's off screen.
  const inView = useInView(ref, { margin: '0px 200px 0px 200px' });
  return (
    <article ref={ref} className={`relative flex ${inView ? '' : 'paused'} min-h-[100svh] w-full shrink-0 flex-col items-center justify-center gap-6 overflow-hidden px-5 py-20 text-navy lg:h-screen lg:w-[88vw] lg:flex-row lg:gap-12 lg:px-16 lg:py-0 ${TINTS[i]}`}>
      <span className="pointer-events-none absolute right-4 top-16 font-display text-[38vw] leading-none text-navy/[0.035] lg:right-12 lg:top-8 lg:text-[22vw]" aria-hidden>0{i + 1}</span>
      <div className="relative z-10 w-full lg:w-[44%]">
        <div className="mb-5 flex items-center gap-3">
          <span className="clay flex h-11 w-11 items-center justify-center rounded-2xl font-ui text-sm font-bold text-navy" style={{ background: hex }}>0{i + 1}</span>
          <h3 className="font-ui text-sm font-bold uppercase tracking-[0.2em] text-navy/70">{s.name}</h3>
        </div>
        <RevealHeadline as="p" lines={s.hook} className="text-depth text-[11vw] text-navy sm:text-6xl lg:text-[4.4vw]" lineClassName={(k) => (k === s.hook.length - 1 && s.hook.length > 1 ? 'text-pink' : '')} />
        <p className="mt-5 max-w-md text-base text-navy/65 md:text-lg">{s.short}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <PopButton to={`/services/${s.slug}`} variant="navy" icon={<ArrowRight size={18} />}>EXPLORE SERVICE</PopButton>
        </div>
      </div>
      <div className="relative z-10 flex w-full items-center justify-center lg:w-[56%]">
        {/* soft 3D platform the visual floats above */}
        <div className="absolute aspect-square w-[min(88%,500px)] rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, #fff 0%, ${hex}55 55%, ${hex}99 100%)`, boxShadow: `0 30px 40px -30px ${hex}` }} aria-hidden />
        <div className="relative w-full"><Visual /></div>
      </div>
    </article>
  );
}

export function ServicesShowcase() {
  const desktop = useIsDesktop();
  const reduced = useReducedMotion();
  const horizontal = desktop && !reduced;
  return (
    <section id="services" aria-labelledby="services-title" className="relative bg-white">
      <div className="relative overflow-hidden px-5 pb-10 pt-24 md:px-10 md:pt-32">
        <div className="aura -right-20 top-10 h-80 w-80 bg-yellow" aria-hidden />
        <div className="relative mx-auto max-w-[1400px]">
          <Reveal><span className="font-ui text-xs font-semibold uppercase tracking-[0.3em] text-pink">Our services — 5 worlds</span></Reveal>
          <RevealHeadline lines={['CREATIVITY IS NICE.', 'RESULTS ARE NICER.']} className="text-depth mt-4 text-[13vw] text-navy md:text-[9vw] xl:text-[140px]" lineClassName={(i) => (i === 1 ? 'text-pink text-depth-pink' : '')} />
          <h2 id="services-title" className="sr-only">Our services</h2>
          <Reveal delay={0.2}><p className="mt-6 max-w-md font-ui text-sm font-medium uppercase tracking-widest text-navy/45">{horizontal ? 'Keep scrolling — the worlds slide by →' : 'Hover or tap each world to play'}</p></Reveal>
        </div>
      </div>
      {horizontal ? <HorizontalTrack /> : <div>{SERVICES.map((s, i) => <World key={s.id} s={s} i={i} />)}</div>}
    </section>
  );
}

function HorizontalTrack() {
  const section = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  useLayoutEffect(() => {
    const measure = () => { if (track.current) setDist(track.current.scrollWidth - window.innerWidth); };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  return (
    <div ref={section} style={{ height: `calc(100vh + ${dist}px)` }} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden">
        <motion.div ref={track} style={{ x, willChange: 'transform' }} className="flex h-full w-max">
          {SERVICES.map((s, i) => <World key={s.id} s={s} i={i} />)}
        </motion.div>
        <div className="glass absolute bottom-6 left-1/2 h-2.5 w-48 -translate-x-1/2 overflow-hidden rounded-full !p-0" aria-hidden>
          <motion.div style={{ width: bar }} className="h-full rounded-full bg-pink" />
        </div>
      </div>
    </div>
  );
}
