import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Sparkles, Lightbulb, Eye, MessagesSquare, TrendingUp } from 'lucide-react';
import { lazy, Suspense, useRef, useState } from 'react';
import { Mascot, type Pose } from '../components/characters/Mascot';
import { RevealHeadline, Reveal } from '../components/ui/Motion';
import { PopButton } from '../components/ui/PopButton';
import { useIsDesktop } from '../lib/hooks';

const LabScene = lazy(() => import('../components/three/Scenes').then((m) => ({ default: m.LabScene })));

const MACHINE_WORDS = ['IDEAS', 'ATTENTION', 'ENGAGEMENT', 'GROWTH', 'POP!'];
const WORD_BG = ['#FFE31E', '#ED0E5F', '#6ED4ED', '#FFFFFF', '#FFE31E'];

export default function About() {
  return (
    <>
      <LabHero />
      <Story />
      <Journey />
      <Collaborate />
    </>
  );
}

function LabHero() {
  const [bursts, setBursts] = useState<{ id: number; i: number; x: number }[]>([]);
  const count = useRef(0);
  const make = () => {
    const i = count.current++ % MACHINE_WORDS.length;
    const id = Date.now() + Math.random();
    setBursts((b) => [...b.slice(-5), { id, i, x: (Math.random() - 0.5) * 220 }]);
    setTimeout(() => setBursts((b) => b.filter((w) => w.id !== id)), 2400);
  };
  return (
    <section className="relative overflow-hidden bg-white pb-16 pt-32 md:pb-24 md:pt-40">
      <div className="aura -left-20 top-20 h-96 w-96 bg-sky" aria-hidden />
      <div className="aura right-0 bottom-0 h-96 w-96 bg-pink !opacity-20" aria-hidden />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-6 px-5 md:px-10 lg:grid-cols-2">
        <div>
          <Reveal><span className="font-ui text-xs font-semibold uppercase tracking-[0.3em] text-pink">About MarketingPop · The creative lab</span></Reveal>
          <RevealHeadline as="h1" immediate delay={0.2} lines={["WE'RE NOT HERE", 'TO MAKE THE INTERNET', 'MORE BORING.']}
            className="text-depth mt-5 text-[12.5vw] text-navy md:text-[7.5vw] lg:text-[5.4vw]" lineClassName={(i) => (i === 2 ? 'text-pink text-depth-pink' : '')} />
        </div>
        <div className="relative h-[52svh] min-h-[380px] lg:h-[620px]">
          <Suspense fallback={null}><LabScene className="h-full w-full" onMachine={make} /></Suspense>
          <div className="absolute bottom-10 left-0 w-[34%] max-w-[200px]"><Mascot pose={bursts.length ? 'cheer' : 'point'} className="w-full" /></div>
          <div className="pointer-events-none absolute left-[58%] top-[18%]" aria-live="polite">
            <AnimatePresence>
              {bursts.map((b) => (
                <motion.span key={b.id} className={`clay absolute whitespace-nowrap rounded-full px-4 py-1.5 font-display text-2xl ${b.i === 1 ? 'text-white' : 'text-navy'}`} style={{ background: WORD_BG[b.i] }}
                  initial={{ x: '-50%', y: 120, scale: 0.2, opacity: 0 }} animate={{ x: `calc(-50% + ${b.x}px)`, y: -40, scale: 1, opacity: 1, rotate: b.x / 12 }} exit={{ opacity: 0, y: -100, scale: 0.6 }}
                  transition={{ type: 'spring', stiffness: 160, damping: 14 }}>{MACHINE_WORDS[b.i]}</motion.span>
              ))}
            </AnimatePresence>
          </div>
          <button onClick={make} className="glass absolute bottom-2 left-[58%] -translate-x-1/2 rounded-full px-4 py-2 font-ui text-xs font-bold uppercase tracking-widest text-navy">
            <Sparkles size={14} className="mr-1 inline text-pink" /> Run the idea machine
          </button>
        </div>
      </div>
    </section>
  );
}

const STORY: { text: string; pose: Pose; big?: boolean }[] = [
  { text: "We're MarketingPop — a creative marketing agency for businesses looking to bring fresh ideas to their marketing.", pose: 'cool', big: true },
  { text: 'We like thoughtful strategies, interesting visuals and content that feels worth paying attention to.', pose: 'lean' },
  { text: "For us, marketing isn't just about posting every day, jumping on every trend or making things look pretty.", pose: 'think' },
  { text: "It's about understanding a brand, figuring out what makes it interesting and finding creative ways to communicate that.", pose: 'scan' },
  { text: 'We bring together creativity, strategy, design and technology to help businesses express their ideas and build their presence.', pose: 'cheer' },
];

function StoryLine({ text, big, onActive }: { text: string; big?: boolean; onActive: () => void }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'start 35%'] });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.15, 1]);
  const x = useTransform(scrollYProgress, [0, 1], [40, 0]);
  return (
    <motion.p ref={ref} style={{ opacity, x }} onViewportEnter={onActive} viewport={{ margin: '-45% 0px -45% 0px' }}
      className={`font-body font-bold leading-[1.15] tracking-tight text-navy ${big ? 'text-3xl md:text-5xl' : 'text-2xl md:text-4xl'}`}>{text}</motion.p>
  );
}

function Story() {
  const [pose, setPose] = useState<Pose>('cool');
  const desktop = useIsDesktop();
  return (
    <section className="relative overflow-x-clip bg-[#FBF8F5] px-5 py-24 md:px-10 md:py-36">
      <div className="relative mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[260px_1fr]">
        {desktop && (
          <div>
            <div className="sticky top-36"><Mascot pose={pose} className="w-56" /></div>
          </div>
        )}
        <div className="space-y-14 md:space-y-20">
          {STORY.map((s) => <StoryLine key={s.text} text={s.text} big={s.big} onActive={() => setPose(s.pose)} />)}
          <motion.p initial={{ scale: 0.5, rotate: -10, opacity: 0 }} whileInView={{ scale: 1, rotate: -2, opacity: 1 }} viewport={{ once: true, margin: '-20%' }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}
            className="inline-block rounded-[32px] bg-pink px-7 py-5 font-display text-4xl text-white shadow-[inset_0_3px_0_rgba(255,255,255,.3),inset_0_-12px_24px_rgba(0,0,0,.12),0_30px_50px_-24px_rgba(237,14,95,.7)] md:text-6xl">
            And yes, we like our ideas a little extra.
          </motion.p>
        </div>
      </div>
    </section>
  );
}

const STAGES = [
  { word: 'IDEAS', text: "Every brand has a story. Let's find an interesting way to tell it.", color: '#FFE31E', ink: '#B89A00', Icon: Lightbulb },
  { word: 'ATTENTION', text: 'Create something that makes people pause and take a look.', color: '#ED0E5F', ink: '#ED0E5F', Icon: Eye },
  { word: 'ENGAGEMENT', text: 'Start conversations and give people something to connect with.', color: '#6ED4ED', ink: '#2FA6C4', Icon: MessagesSquare },
  { word: 'GROWTH', text: 'Keep learning, experimenting and improving along the way.', color: '#1E2A36', ink: '#1E2A36', Icon: TrendingUp },
];

function Journey() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] });
  const path = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const d = 'M50 0 C 90 50, 90 60, 50 100 S 10 150, 50 200 S 90 250, 50 300 S 10 350, 50 400';
  return (
    <section className="relative overflow-hidden bg-white px-5 py-24 md:px-10 md:py-36" aria-labelledby="philosophy-title">
      <div className="aura left-1/3 top-1/3 h-96 w-96 bg-yellow !opacity-25" aria-hidden />
      <div className="relative mx-auto max-w-[1200px]">
        <span className="font-ui text-xs font-semibold uppercase tracking-[0.3em] text-pink">Our philosophy</span>
        <RevealHeadline lines={['GOOD MARKETING STARTS', 'WITH A GOOD IDEA.']} className="text-depth mt-4 text-[11vw] text-navy md:text-7xl lg:text-8xl" lineClassName={(i) => (i === 1 ? 'text-pink' : '')} />
        <h2 id="philosophy-title" className="sr-only">Good marketing starts with a good idea.</h2>

        <div ref={ref} className="relative mt-20">
          <svg className="absolute left-6 top-0 h-full w-[calc(100%-48px)] md:left-0 md:w-full" viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden>
            <path d={d} fill="none" stroke="rgba(30,42,54,.08)" strokeWidth="6" vectorEffect="non-scaling-stroke" className="hidden md:block" />
            <motion.path d={d} fill="none" stroke="#ED0E5F" strokeWidth="6" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ pathLength: path }} className="hidden md:block" />
            <line x1="0" y1="0" x2="0" y2="400" stroke="rgba(30,42,54,.08)" strokeWidth="4" vectorEffect="non-scaling-stroke" className="md:hidden" />
            <motion.line x1="0" y1="0" x2="0" y2="400" stroke="#ED0E5F" strokeWidth="4" vectorEffect="non-scaling-stroke" style={{ pathLength: path }} className="md:hidden" />
          </svg>
          <ol className="relative space-y-20 md:space-y-28">
            {STAGES.map((s, i) => (
              <li key={s.word} className={`relative pl-14 md:w-1/2 md:pl-0 ${i % 2 ? 'md:ml-auto md:pl-20' : 'md:pr-20'}`}>
                <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-15%' }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="soft-card p-7 md:p-9">
                  <div className="flex items-center gap-4">
                    <motion.span whileInView={{ rotate: [0, -12, 12, 0], scale: [0.6, 1.15, 1] }} viewport={{ once: true }} transition={{ duration: 0.7 }}
                      className="clay flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl" style={{ background: s.color, color: i === 3 || i === 1 ? '#fff' : '#1E2A36' }}>
                      <s.Icon size={24} />
                    </motion.span>
                    <span className="font-ui text-sm font-semibold text-navy/40">0{i + 1}</span>
                  </div>
                  <h3 className="mt-5 font-display text-5xl md:text-7xl" style={{ color: s.ink }}>{s.word}</h3>
                  <p className="mt-3 text-lg text-navy/70 md:text-xl">{s.text}</p>
                </motion.div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Collaborate() {
  return (
    <section className="relative overflow-hidden bg-[#EFFAFD] px-5 py-24 md:px-10 md:py-32">
      <div className="absolute -right-6 bottom-0 hidden w-64 md:block lg:right-20 lg:w-72"><Mascot pose="tilt" className="w-full" /></div>
      <div className="relative mx-auto max-w-[1100px]">
        <RevealHeadline lines={['ENOUGH ABOUT US.', "LET'S TALK ABOUT", 'YOUR BRAND.']} className="text-depth text-[12vw] text-navy md:text-8xl" lineClassName={(i) => (i === 2 ? 'text-pink text-depth-pink' : '')} />
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-xl text-lg font-medium text-navy/75 md:text-xl">Got an idea, a business or just a feeling that your marketing needs something different?</p>
          <p className="mt-2 max-w-xl text-lg font-medium text-navy/75 md:text-xl">We'd love to hear about it.</p>
        </Reveal>
        <div className="mt-10"><PopButton whatsapp variant="pink" size="lg">LET'S COLLABORATE</PopButton></div>
      </div>
    </section>
  );
}
