import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { FINDER_OPTIONS, MAX_PICKS, type ProblemId } from '../../data/game';
import { ACCENT_HEX } from '../../data/services';
import { Bubble, Mascot } from '../characters/Mascot';
import { RevealHeadline, Reveal } from '../ui/Motion';
import { PopButton } from '../ui/PopButton';

/** Homepage teaser: pick bubbles, then hand the picks to the full game. */
export function ServiceFinder() {
  const [picked, setPicked] = useState<ProblemId[]>([]);
  const toggle = (id: ProblemId) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX_PICKS ? p : [...p, id]));

  return (
    <section aria-labelledby="finder-title" className="relative overflow-hidden bg-[#F7FCFE] px-5 py-24 md:px-10 md:py-32">
      <div className="aura -left-24 bottom-0 h-96 w-96 bg-sky" aria-hidden />
      <div className="relative mx-auto max-w-[1400px]">
        <div className="soft-card relative !rounded-[44px] p-6 md:p-12">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-center">
            <div className="lg:w-[42%]">
              <div className="flex items-end gap-3">
                <Mascot pose={picked.length ? 'cheer' : 'think'} className="w-28 shrink-0 md:w-36" />
                <div className="mb-12">
                  <Bubble key={picked.length}>{picked.length === 0 ? "Let's play a little game." : picked.length < MAX_PICKS ? 'Ooh, interesting. Any more?' : 'Got it! Ready when you are.'}</Bubble>
                </div>
              </div>
              <RevealHeadline lines={['WHAT DOES YOUR BRAND', 'NEED RIGHT NOW?']} className="text-depth mt-6 text-[12vw] text-navy md:text-7xl" lineClassName={(i) => (i === 1 ? 'text-pink' : '')} />
              <h2 id="finder-title" className="sr-only">What does your brand need right now?</h2>
              <Reveal><p className="mt-4 font-ui text-sm font-semibold uppercase tracking-[0.2em] text-navy/50">Let's play a little game. · <span className="text-pink">{picked.length}/{MAX_PICKS}</span> picked</p></Reveal>
            </div>

            <div className="relative flex flex-wrap justify-center gap-4 lg:w-[58%]" role="group" aria-label="What does your brand need?">
              {FINDER_OPTIONS.map((o, i) => {
                const on = picked.includes(o.problem);
                const full = !on && picked.length >= MAX_PICKS;
                return (
                  <span key={o.problem} className="inline-block" style={{ animation: on ? undefined : `floaty ${4 + i * 0.6}s ease-in-out ${i * 0.3}s infinite` }}>
                    <motion.button onClick={() => toggle(o.problem)} aria-pressed={on} disabled={full} data-cursor="pop"
                      initial={{ opacity: 0, scale: 0.5, y: 30 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={{ once: true }}
                      animate={{ scale: on ? 1.06 : 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 16, delay: i * 0.05 }}
                      whileHover={full ? undefined : { y: -6 }} whileTap={{ scale: 0.92 }}
                      className={`relative flex items-center gap-3 rounded-full px-6 py-5 text-left font-ui text-base font-semibold text-navy transition-[background,box-shadow] md:text-lg ${on ? 'clay' : 'bg-white shadow-[0_10px_26px_-14px_rgba(30,42,54,.35),inset_0_-4px_10px_rgba(30,42,54,.04)] ring-1 ring-navy/5'} ${full ? 'opacity-40' : ''}`}
                      style={{ background: on ? ACCENT_HEX[o.color] : undefined, color: on && o.color === 'pink' ? '#fff' : undefined }}>
                      <motion.span animate={{ scale: on ? 1 : 0.7 }} className={`flex h-7 w-7 items-center justify-center rounded-full ${on ? 'bg-white text-navy' : 'bg-navy/[0.06]'}`}>
                        {on && <Check size={16} strokeWidth={3.5} />}
                      </motion.span>
                      {o.label}
                    </motion.button>
                  </span>
                );
              })}
            </div>
          </div>
          <div className="mt-12 flex flex-col items-center gap-3">
            <PopButton to="/game" state={{ preselect: picked }} variant="pink" size="lg" icon={<ArrowRight size={18} />}>HELP ME FIGURE IT OUT!</PopButton>
          </div>
        </div>
      </div>
    </section>
  );
}
