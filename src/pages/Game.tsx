import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, FastForward, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bubble, Mascot, type Pose } from '../components/characters/Mascot';
import { PopButton } from '../components/ui/PopButton';
import { diagnose, isDisabled, MAX_PICKS, PROBLEMS, toggleProblem, whatsappMessage, type ProblemId } from '../data/game';
import { ACCENT_HEX, serviceById } from '../data/services';
import { useReducedMotion } from '../lib/hooks';

type Screen = 'intro' | 'select' | 'diagnose' | 'result';
/** POP strikes a different pose for each problem. */
const POSE: Record<ProblemId, Pose> = { social: 'cheer', design: 'think', gbp: 'scan', video: 'lean', nfc: 'point', unsure: 'tilt' };

const lift = 'shadow-[inset_0_3px_0_rgba(255,255,255,.6),inset_0_-10px_22px_rgba(30,42,54,.06),0_24px_44px_-24px_rgba(30,42,54,.4)]';

export default function Game() {
  const location = useLocation();
  const preselect = ((location.state as { preselect?: ProblemId[] } | null)?.preselect ?? []).slice(0, MAX_PICKS);
  const [screen, setScreen] = useState<Screen>(preselect.length ? 'select' : 'intro');
  const [picked, setPicked] = useState<ProblemId[]>(preselect);
  const top = useRef<HTMLDivElement>(null);

  const go = (s: Screen) => {
    setScreen(s);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section ref={top} className="relative min-h-[100svh] overflow-hidden bg-white pb-20 pt-28 text-navy md:pt-32" aria-live="polite">
      <div className="aura -left-24 top-20 h-[420px] w-[420px] bg-sky" aria-hidden />
      <div className="aura -right-24 bottom-0 h-[420px] w-[420px] bg-yellow !opacity-30" aria-hidden />
      <div className="relative mx-auto max-w-[1300px] px-5 md:px-10">
        <Progress screen={screen} />
        <AnimatePresence mode="wait">
          {screen === 'intro' && <Intro key="intro" onStart={() => go('select')} />}
          {screen === 'select' && <Select key="select" picked={picked} setPicked={setPicked} onNext={() => go('diagnose')} />}
          {screen === 'diagnose' && <Diagnose key="diag" picked={picked} onDone={() => go('result')} />}
          {screen === 'result' && <Result key="result" picked={picked} onReplay={() => { setPicked([]); go('select'); }} />}
        </AnimatePresence>
      </div>
    </section>
  );
}

function Progress({ screen }: { screen: Screen }) {
  const steps: Screen[] = ['intro', 'select', 'diagnose', 'result'];
  const idx = steps.indexOf(screen);
  return (
    <div className="glass mb-10 inline-flex items-center gap-2 rounded-full px-4 py-2" aria-label={`Step ${idx + 1} of 4`}>
      <span className="mr-2 font-ui text-[11px] font-bold uppercase tracking-[0.3em] text-navy/60">Mini Marketing Game</span>
      {steps.map((s, i) => (
        <motion.span key={s} className="h-2 rounded-full" animate={{ width: i === idx ? 40 : 12, backgroundColor: i <= idx ? '#ED0E5F' : 'rgba(30,42,54,.1)' }} />
      ))}
    </div>
  );
}

const screenAnim = { initial: { opacity: 0, y: 40 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -30, scale: 0.97 }, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const } };

/* ── START ── */
function Intro({ onStart }: { onStart: () => void }) {
  return (
    <motion.div {...screenAnim} className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <h1 className="text-depth font-display text-[13vw] md:text-[8vw] lg:text-[6.4vw]">
          <span className="block">YOUR BRAND HAS A PROBLEM.</span>
          <span className="block text-navy/70">LET'S MAKE IT A</span>
          <span className="text-depth-pink block text-pink">POP SOLUTION.</span>
        </h1>
        <p className="mt-6 max-w-md text-lg text-navy/70">No boring questions. No complicated marketing words. Just 30 seconds.</p>
        <div className="mt-8"><PopButton variant="pink" size="lg" onClick={onStart} icon={<ArrowRight size={18} />}>LET'S POP THE PROBLEM!</PopButton></div>
      </div>
      <div className="relative mx-auto h-[380px] w-full max-w-[440px]" aria-hidden>
        <div className="absolute inset-[8%] rounded-full" style={{ background: 'radial-gradient(circle at 35% 30%, #fff, #e7f8fc 55%, #c9eff8)', boxShadow: 'inset 0 -30px 60px rgba(110,212,237,.35), 0 40px 80px -40px rgba(58,159,184,.6)' }} />
        <div className="absolute inset-[4%] animate-spin-slow rounded-full border-2 border-dashed border-pink/30" />
        <div className="absolute left-1/2 top-1/2 w-48 -translate-x-1/2 -translate-y-1/2"><Mascot pose="jump" className="w-full" /></div>
        {['🤷', '🎨', '📍'].map((e, i) => (
          <span key={e} className={`clay absolute flex h-14 w-14 items-center justify-center rounded-2xl text-2xl animate-floaty ${['left-0 top-6 bg-yellow', 'right-0 top-16 bg-sky', 'bottom-6 right-10 bg-white'][i]}`} style={{ animationDelay: `${i}s` }}>{e}</span>
        ))}
      </div>
    </motion.div>
  );
}

/* ── SCREEN 1 ── */
function Select({ picked, setPicked, onNext }: { picked: ProblemId[]; setPicked: (p: ProblemId[]) => void; onNext: () => void }) {
  const [nudge, setNudge] = useState(false);
  const [popped, setPopped] = useState<{ id: ProblemId; k: number } | null>(null);
  const reduced = useReducedMotion();
  const full = picked.length >= MAX_PICKS && !picked.includes('unsure');

  const click = (id: ProblemId) => {
    const next = toggleProblem(picked, id);
    if (next !== picked && next.includes(id) && !picked.includes(id)) setPopped({ id, k: Date.now() });
    setPicked(next);
    setNudge(false);
  };

  return (
    <motion.div {...screenAnim}>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h2 className="text-depth font-display text-[10vw] md:text-6xl lg:text-7xl">PICK UP TO 3 THINGS THAT SOUND <span className="text-pink">PAINFULLY FAMILIAR.</span></h2>
        <motion.div key={picked.length} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="clay shrink-0 rounded-full bg-yellow px-5 py-2.5 font-ui text-sm font-bold uppercase tracking-wider text-navy" role="status">
          {picked.length}/{MAX_PICKS} PROBLEMS SELECTED
        </motion.div>
      </div>
      {full && <p className="mt-3 font-ui text-sm font-semibold text-pink">That's 3! Tap a selected one to swap it out.</p>}

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="group" aria-label="Marketing problems">
        {PROBLEMS.map((p, i) => {
          const on = picked.includes(p.id);
          const dis = isDisabled(picked, p.id);
          const dark = on && p.color === 'pink';
          return (
            <motion.button
              key={p.id}
              onClick={() => click(p.id)}
              disabled={dis}
              aria-pressed={on}
              aria-disabled={dis}
              data-cursor="pop"
              initial={{ opacity: 0, y: 40, scale: 0.85 }}
              animate={{ opacity: dis ? 0.4 : 1, y: 0, scale: on ? 1.03 : 1 }}
              transition={{ type: 'spring', stiffness: 280, damping: 18, delay: popped ? 0 : i * 0.06 }}
              whileHover={dis ? undefined : { y: -6 }}
              whileTap={dis ? undefined : { scale: 0.96 }}
              className={`relative flex min-h-[220px] flex-col items-start rounded-[32px] p-6 text-left transition-colors disabled:cursor-not-allowed ${lift} ${on ? (dark ? 'text-white' : 'text-navy') : 'bg-white text-navy ring-1 ring-navy/5'}`}
              style={{ background: on ? ACCENT_HEX[p.color] : undefined }}
            >
              <div className="flex w-full items-start justify-between">
                <span className="text-4xl" aria-hidden>{p.emoji}</span>
                <Mascot pose={on ? POSE[p.id] : 'peek'} follow={false} shadow={false} className={`w-14 transition-transform ${on ? 'scale-110' : 'opacity-80'}`} />
              </div>
              <span className={`mt-2 font-ui text-[11px] font-bold uppercase tracking-[0.2em] ${on ? 'opacity-70' : 'text-pink'}`}>{p.category}</span>
              <span className="mt-1 font-display text-3xl leading-[0.95]">{p.title}</span>
              <span className={`mt-2 text-sm font-semibold ${on ? 'opacity-80' : 'text-navy/55'}`}>{p.detail}</span>
              <AnimatePresence>
                {on && (
                  <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} className="clay absolute -right-3 -top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-pink">
                    <Check strokeWidth={4} size={20} />
                  </motion.span>
                )}
              </AnimatePresence>
              {popped?.id === p.id && !reduced && <PopBurst key={popped.k} />}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-10 flex flex-col items-start gap-3">
        <PopButton variant="pink" size="lg" icon={<ArrowRight size={18} />} onClick={() => (picked.length ? onNext() : setNudge(true))} disabled={false}>THAT'S ME! →</PopButton>
        <AnimatePresence>{nudge && <motion.p role="alert" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: [0, -8, 8, -4, 0] }} exit={{ opacity: 0 }} className="font-ui text-sm font-bold text-pink">Pick at least one problem first — we can't pop thin air!</motion.p>}</AnimatePresence>
      </div>
    </motion.div>
  );
}

function PopBurst() {
  return (
    <span className="pointer-events-none absolute inset-0" aria-hidden>
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <motion.span key={i} className="absolute left-1/2 top-1/2 h-3 w-3 rounded-full shadow-sm" style={{ background: ['#FFE31E', '#6ED4ED', '#ED0E5F', '#1E2A36'][i % 4] }}
            initial={{ x: 0, y: 0, scale: 1.2, opacity: 1 }} animate={{ x: Math.cos(a) * 170, y: Math.sin(a) * 120, scale: 0, opacity: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} />
        );
      })}
    </span>
  );
}

/* ── SCREEN 2 ── */
const LINES = ['Checking your content...', 'Investigating your visibility...', 'Looking for missing POP...'];
function Diagnose({ picked, onDone }: { picked: ProblemId[]; onDone: () => void }) {
  const reduced = useReducedMotion();
  const DURATION = reduced ? 900 : 2700;
  const [line, setLine] = useState(0);
  const [popOpen, setPopOpen] = useState(false);
  const items = PROBLEMS.filter((p) => picked.includes(p.id));
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const step = DURATION / 3.4;
    const t1 = setTimeout(() => setLine(1), step);
    const t2 = setTimeout(() => setLine(2), step * 2);
    const t3 = setTimeout(() => setPopOpen(true), DURATION - 450);
    const t4 = setTimeout(() => done.current(), DURATION);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, [DURATION]);

  return (
    <motion.div {...screenAnim} className="flex flex-col items-center text-center">
      <h2 className="text-depth font-display text-[10vw] md:text-7xl">HOLD ON... WE'RE <span className="text-pink">CONNECTING THE DOTS!</span></h2>
      <div className="relative mt-10 flex h-[340px] w-full max-w-[560px] items-end justify-center">
        <div className="absolute bottom-6 left-0 w-24 md:w-28"><Mascot pose="scan" follow={false} className="w-full" /></div>
        {items.map((p, i) => (
          <motion.span key={p.id} className="clay absolute flex h-16 w-16 items-center justify-center rounded-full text-3xl" style={{ background: ACCENT_HEX[p.color] }}
            initial={{ x: (i - (items.length - 1) / 2) * 110, y: -230, scale: 1 }}
            animate={{ x: 0, y: -110, scale: 0.2, opacity: [1, 1, 0] }}
            transition={{ duration: DURATION / 1000 * 0.5, delay: (DURATION / 1000) * 0.12 + i * 0.18, ease: 'easeIn' }}>
            {p.emoji}
          </motion.span>
        ))}
        <motion.div className="relative w-56 md:w-64" animate={popOpen ? { scale: [1, 1.15, 0.9, 1.05] } : { x: [0, -3, 3, -2, 2, 0] }} transition={popOpen ? { duration: 0.4 } : { repeat: Infinity, duration: 0.35, repeatDelay: 0.2 }}>
          <motion.div className={`mx-auto h-14 w-40 rounded-t-[50px] bg-pink ${lift}`} animate={popOpen ? { y: -70, rotate: -25, opacity: 0 } : {}} transition={{ duration: 0.35 }} />
          <div className={`rounded-[28px] bg-white p-4 ${lift}`}>
            <div className="flex justify-center gap-2">{['#FFE31E', '#ED0E5F', '#6ED4ED'].map((c, i) => <motion.span key={c} className="h-4 w-4 rounded-full shadow-inner" style={{ background: c }} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.2 }} />)}</div>
            <div className="mt-3 h-5 overflow-hidden rounded-full bg-navy/[0.06] shadow-inner">
              <motion.div className="h-full rounded-full" style={{ background: 'repeating-linear-gradient(45deg,#FFE31E 0 10px,#ED0E5F 10px 20px,#6ED4ED 20px 30px)' }} initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: DURATION / 1000 - 0.3, ease: 'easeInOut' }} />
            </div>
          </div>
          {popOpen && (
            <motion.span className="clay absolute left-1/2 top-0 -translate-x-1/2 rounded-xl bg-yellow px-3 py-1 font-display text-3xl text-navy" initial={{ scale: 0, y: 0 }} animate={{ scale: 1.2, y: -60 }}>POP!</motion.span>
          )}
        </motion.div>
      </div>
      <div className="mt-8 h-8">
        <AnimatePresence mode="wait">
          <motion.p key={line} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="font-ui text-lg font-bold text-navy/70">“{LINES[line]}”</motion.p>
        </AnimatePresence>
      </div>
      <button onClick={onDone} className="glass mt-6 flex items-center gap-2 rounded-full px-4 py-2 font-ui text-xs font-bold uppercase tracking-widest text-navy/70 hover:text-pink">
        <FastForward size={14} /> Skip animation
      </button>
    </motion.div>
  );
}

/* ── SCREEN 3 ── */
function Result({ picked, onReplay }: { picked: ProblemId[]; onReplay: () => void }) {
  const { picked: items, solutions, combined } = diagnose(picked);
  const serviceLinks = Array.from(new Set(items.map((p) => p.serviceId))).filter(Boolean).map((id) => serviceById(id!));
  return (
    <motion.div {...screenAnim}>
      <div className="flex items-end gap-4">
        <Mascot pose="cheer" className="w-24 shrink-0" />
        <div className="mb-10"><Bubble>Your POP diagnosis is ready!</Bubble></div>
      </div>
      <h2 className="text-depth mt-5 font-display text-[10vw] md:text-6xl lg:text-7xl">
        {combined ? <>LOOKS LIKE YOUR BRAND NEEDS A LITTLE MORE <span className="text-pink">POP</span> IN MULTIPLE PLACES!</> : <span className="text-pink">{items[0]?.diagnosis}</span>}
      </h2>

      <div className={`mt-10 grid gap-5 ${items.length === 2 ? 'md:grid-cols-2' : items.length === 3 ? 'md:grid-cols-3' : 'max-w-2xl'}`}>
        {items.map((p, i) => {
          const dark = p.color === 'pink';
          return (
            <motion.article key={p.id} initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.15, type: 'spring', stiffness: 160, damping: 15 }}
              className={`relative flex flex-col rounded-[32px] p-6 md:p-8 ${lift} ${dark ? 'text-white' : 'text-navy'}`} style={{ background: ACCENT_HEX[p.color] }}>
              <div className="flex items-center justify-between">
                <span className="text-4xl" aria-hidden>{p.emoji}</span>
                <Mascot pose={POSE[p.id]} follow={false} className="w-16" />
              </div>
              <h3 className="mt-3 font-display text-4xl leading-none md:text-5xl">{p.diagnosis}</h3>
              <p className="mt-4 flex-1 text-lg font-semibold leading-snug">“{p.quote}”</p>
              <p className="mt-5 rounded-2xl bg-white/90 px-4 py-3 font-ui text-sm font-bold uppercase tracking-wider text-navy shadow-inner">Solution: {p.solution}.</p>
            </motion.article>
          );
        })}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="soft-card mt-10 !rounded-[36px] p-6 md:p-8">
        <p className="font-ui text-xs font-bold uppercase tracking-[0.3em] text-pink">Recommended for you</p>
        <ul className="mt-4 flex flex-wrap gap-3">
          {solutions.map((s) => {
            const svc = serviceLinks.find((x) => items.find((p) => p.solution === s)?.serviceId === x.id);
            return (
              <li key={s}>
                {svc ? (
                  <Link to={`/services/${svc.slug}`} className="flex items-center gap-2 rounded-full bg-[#F6F8FA] px-4 py-2 font-ui text-sm font-bold text-navy ring-1 ring-navy/5 transition hover:-translate-y-1 hover:bg-yellow">
                    {s} <ArrowRight size={14} />
                  </Link>
                ) : (
                  <span className="flex items-center gap-2 rounded-full bg-[#F6F8FA] px-4 py-2 font-ui text-sm font-bold text-navy ring-1 ring-navy/5">{s}</span>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <PopButton whatsapp={whatsappMessage(picked)} variant="pink" size="lg">LET'S TALK TO MARKETINGPOP</PopButton>
          <PopButton variant="white" icon={<RotateCcw size={16} />} onClick={onReplay}>PLAY AGAIN</PopButton>
        </div>
      </motion.div>
    </motion.div>
  );
}
