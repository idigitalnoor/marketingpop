import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { FAQS } from '../../data/faq';
import { Mascot } from '../characters/Mascot';
import { RevealHeadline } from '../ui/Motion';

const AVATAR = `${import.meta.env.BASE_URL}brand/mascot.webp`;

/** Conversational FAQ: questions as visitor bubbles, answers as POP's replies. */
export function FAQ({ tone = 'white' }: { tone?: 'white' | 'tint' }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section aria-labelledby="faq-title" className={`relative overflow-hidden px-5 py-24 md:px-10 md:py-32 ${tone === 'tint' ? 'bg-[#FBF8F5]' : 'bg-white'}`}>
      <div className="aura -right-20 top-20 h-80 w-80 bg-pink !opacity-15" aria-hidden />
      <div className="relative mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <RevealHeadline lines={['GOT QUESTIONS?', "WE'VE GOT ANSWERS."]} className="text-depth text-[12vw] text-navy md:text-7xl" lineClassName={(i) => (i === 1 ? 'text-pink' : '')} />
          <h2 id="faq-title" className="sr-only">Got questions? We've got answers.</h2>
          <Mascot pose={open === null ? 'think' : 'lean'} className="mt-10 hidden w-44 lg:block" />
        </div>
        <ul className="space-y-4">
          {FAQS.map((f, i) => {
            const on = open === i;
            return (
              <li key={f.q}>
                <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} aria-controls={`faq-${i}`}
                  className={`group flex w-full items-center justify-between gap-4 rounded-[26px] rounded-br-lg px-5 py-4 text-left transition-all md:px-7 md:py-5 ${on ? 'bg-navy text-white shadow-[0_20px_40px_-20px_rgba(30,42,54,.6)]' : 'soft-card hover:-translate-y-0.5'}`}>
                  <span className="font-body text-lg font-bold md:text-xl">{f.q}</span>
                  <motion.span animate={{ rotate: on ? 135 : 0 }} className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${on ? 'bg-pink text-white' : 'bg-navy/[0.06] text-navy'}`}><Plus size={18} strokeWidth={2.5} /></motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div id={`faq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                      <div className="flex items-end gap-3 pl-6 pt-3 md:pl-16">
                        <img src={AVATAR} alt="" className="h-12 w-11 shrink-0 object-contain drop-shadow-md" />
                        <motion.p initial={{ scale: 0.85, originX: 0, originY: 1 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                          className="clay rounded-3xl rounded-bl-md bg-yellow px-5 py-3 text-base font-medium text-navy md:text-lg">{f.a}</motion.p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
