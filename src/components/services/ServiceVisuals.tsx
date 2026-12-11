import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MessageCircle, MapPin, Play, Pause, Check, Wifi, Star, Phone, Globe } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ServiceId } from '../../data/services';
import { Mascot } from '../characters/Mascot';

/* Soft-3D interactive vignettes. Each works on hover (desktop) and tap (touch). */
const clay = 'clay rounded-2xl';

function useActive() {
  const [hovered, setHovered] = useState(false);
  const [tapped, setTapped] = useState(false);
  return {
    active: hovered || tapped,
    bind: {
      onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === 'mouse') setHovered(true); },
      onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType === 'mouse') setHovered(false); },
      onClick: () => setTapped((v) => !v),
      onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setTapped((v) => !v); } },
      tabIndex: 0,
      role: 'button',
    },
  };
}

/* 1 — Social: a phone that boots a mini social feed */
export function PhoneVisual() {
  const { active, bind } = useActive();
  return (
    <div {...bind} aria-label="Smartphone — hover or tap to open a mini social feed" aria-pressed={active} data-cursor="object" data-cursor-label="Open" className="relative mx-auto flex h-[420px] w-full max-w-[420px] items-center justify-center outline-none [perspective:1000px]">
      <motion.div
        className="relative h-[360px] w-[190px] rounded-[38px] bg-navy p-2 shadow-[inset_0_2px_0_rgba(255,255,255,.2),0_40px_60px_-30px_rgba(30,42,54,.6),0_20px_30px_-20px_rgba(30,42,54,.4)]"
        animate={{ rotateY: active ? 0 : -22, rotateX: active ? 0 : 8, rotateZ: active ? 0 : -6 }}
        transition={{ type: 'spring', stiffness: 160, damping: 16 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[30px] bg-white">
          <div className="absolute left-1/2 top-1.5 h-4 w-16 -translate-x-1/2 rounded-full bg-navy" />
          <AnimatePresence mode="wait">
            {!active ? (
              <motion.div key="off" className="flex h-full flex-col items-center justify-center gap-3" exit={{ opacity: 0 }}>
                <Mascot pose="peek" className="w-24" shadow={false} follow={false} />
                <span className="font-ui text-[10px] font-bold uppercase tracking-widest text-navy/50">Hover me</span>
              </motion.div>
            ) : (
              <motion.div key="on" className="h-full px-2.5 pt-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 overflow-hidden rounded-full bg-ivory"><Mascot pose="cool" className="w-8" shadow={false} follow={false} /></div>
                  <div className="space-y-1"><div className="h-2 w-16 rounded bg-navy/80" /><div className="h-1.5 w-10 rounded bg-navy/25" /></div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-1">
                  {['#ED0E5F', '#FFE31E', '#6ED4ED', '#F0E7DE', '#ED0E5F', '#FFE31E', '#6ED4ED', '#ED0E5F', '#F0E7DE'].map((c, i) => (
                    <motion.div key={i} className="aspect-square rounded-lg shadow-[inset_0_1px_0_rgba(255,255,255,.6)]" style={{ background: c }}
                      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.05 * i, type: 'spring', stiffness: 400, damping: 15 }} />
                  ))}
                </div>
                <motion.div className="mt-3 flex items-center gap-3 text-navy" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                  <motion.span animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, duration: 1.2, delay: 0.6 }}><Heart size={18} fill="#ED0E5F" color="#ED0E5F" /></motion.span>
                  <MessageCircle size={18} />
                  <div className="h-2 flex-1 rounded bg-navy/10" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      {[
        { x: -150, y: -110, el: <Heart size={22} fill="#ED0E5F" color="#ED0E5F" />, bg: 'bg-white' },
        { x: 140, y: -70, el: <MessageCircle size={22} className="text-navy" />, bg: 'bg-sky' },
        { x: 150, y: 110, el: <Star size={20} fill="#1E2A36" className="text-navy" />, bg: 'bg-yellow' },
        { x: -140, y: 120, el: <Heart size={18} fill="#fff" color="#fff" />, bg: 'bg-pink' },
      ].map((b, i) => (
        <motion.span key={i} className={`absolute flex h-14 w-14 items-center justify-center ${clay} ${b.bg}`}
          animate={{ x: active ? b.x * 1.15 : b.x * 0.85, y: active ? b.y * 1.15 : b.y * 0.85, rotate: active ? (i % 2 ? 12 : -12) : 0, scale: active ? 1.1 : 0.92 }}
          transition={{ type: 'spring', stiffness: 150, damping: 12, delay: i * 0.04 }}>{b.el}</motion.span>
      ))}
    </div>
  );
}

/* 2 — GBP: pin over a mini city; the cursor reveals nearby business markers */
const MARKERS = [{ x: 18, y: 30 }, { x: 72, y: 22 }, { x: 30, y: 70 }, { x: 80, y: 64 }, { x: 52, y: 84 }, { x: 12, y: 54 }, { x: 88, y: 42 }, { x: 46, y: 14 }];
export function PinVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState<{ x: number; y: number } | null>(null);
  const [all, setAll] = useState(false);
  return (
    <div ref={ref} className="relative mx-auto h-[420px] w-full max-w-[460px] outline-none" data-cursor="object" data-cursor-label="Scan"
      role="button" tabIndex={0} aria-pressed={all} aria-label="Mini city map — move the cursor or tap to reveal nearby businesses"
      onPointerMove={(e) => { if (e.pointerType !== 'mouse' || !ref.current) return; const r = ref.current.getBoundingClientRect(); setP({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
      onPointerLeave={() => setP(null)} onClick={() => setAll((v) => !v)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAll((v) => !v); } }}>
      <div className="absolute left-1/2 top-[58%] h-[250px] w-[250px] [transform:translate(-50%,-50%)_rotateX(58deg)_rotateZ(-45deg)] [transform-style:preserve-3d]">
        <div className="absolute inset-0 rounded-[32px] bg-white shadow-[0_40px_60px_-20px_rgba(30,42,54,.35)]" />
        <div className="absolute inset-0 grid grid-cols-4 gap-3 p-4 [transform-style:preserve-3d]">
          {Array.from({ length: 16 }).map((_, i) => {
            const h = [28, 46, 18, 60, 34, 12, 52, 24, 40, 20, 64, 30, 16, 44, 26, 36][i];
            const empty = i === 5 || i === 9;
            return <div key={i} className="relative rounded-lg" style={{ background: empty ? 'transparent' : ['#F0E7DE', '#FFFFFF', '#6ED4ED', '#FFE31E'][i % 4], transform: `translateZ(${empty ? 0 : h}px)`, boxShadow: empty ? 'none' : `${h * 0.3}px ${h * 0.3}px ${h * 0.4}px rgba(30,42,54,.18), inset 0 1px 0 rgba(255,255,255,.8)` }} />;
          })}
        </div>
      </div>
      <motion.div className="absolute left-1/2 top-[12%] -translate-x-1/2" animate={{ y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}>
        <div className="flex h-24 w-24 items-center justify-center rounded-full rounded-br-none bg-pink shadow-[inset_0_3px_0_rgba(255,255,255,.35),inset_0_-10px_18px_rgba(0,0,0,.15),0_20px_30px_-10px_rgba(237,14,95,.6)] [transform:rotate(45deg)]">
          <div className="h-9 w-9 rounded-full bg-white shadow-inner" />
        </div>
      </motion.div>
      <span className="absolute left-[calc(50%-32px)] top-[40%] h-16 w-16 rounded-full border-4 border-pink/60" style={{ animation: 'ring 1.8s ease-out infinite' }} />
      {MARKERS.map((m, i) => {
        const near = all || (p ? Math.hypot(p.x - m.x, p.y - m.y) < 26 : false);
        return (
          <motion.div key={i} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${m.x}%`, top: `${m.y}%` }}
            animate={{ opacity: near ? 1 : 0, scale: near ? 1 : 0.3, y: near ? -6 : 10 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }}>
            <div className="glass flex items-center gap-1.5 rounded-full px-2.5 py-1.5">
              <MapPin size={14} className="text-navy" fill={['#FFE31E', '#6ED4ED', '#ED0E5F'][i % 3]} />
              <span className="h-1.5 w-8 rounded bg-navy/25" />
            </div>
          </motion.div>
        );
      })}
      <span className="glass absolute bottom-0 left-1/2 -translate-x-1/2 rounded-full px-3 py-1.5 font-ui text-[10px] font-bold uppercase tracking-widest text-navy/70">Move to scan the city</span>
    </div>
  );
}

/* 3 — Design: a studio whose objects rearrange on hover */
const STUDIO = [
  { key: 'poster', a: { x: -120, y: -100, r: -12 }, b: { x: -95, y: -95, r: 0 }, el: <div className="soft-card flex h-36 w-28 flex-col justify-between !rounded-2xl bg-pink p-3" style={{ background: '#ED0E5F' }}><div className="font-display text-3xl leading-none text-white">POP</div><div className="h-2 w-14 rounded bg-white/70" /></div> },
  { key: 'type', a: { x: 110, y: -120, r: 14 }, b: { x: 45, y: -95, r: 0 }, el: <div className="clay flex h-24 w-24 items-center justify-center rounded-full bg-yellow font-display text-5xl text-navy">Aa</div> },
  { key: 'tri', a: { x: 130, y: 70, r: 25 }, b: { x: 140, y: -95, r: 0 }, el: <svg viewBox="0 0 100 90" className="h-20 w-24 drop-shadow-[0_12px_14px_rgba(30,42,54,.25)]"><path d="M50 6 L94 84 H6 Z" fill="#6ED4ED" stroke="#6ED4ED" strokeWidth="10" strokeLinejoin="round" /></svg> },
  { key: 'swatch', a: { x: -140, y: 80, r: 18 }, b: { x: -95, y: 60, r: 0 }, el: <div className="soft-card flex h-28 w-24 overflow-hidden !rounded-2xl">{['#FFE31E', '#6ED4ED', '#ED0E5F', '#1E2A36'].map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}</div> },
  { key: 'card', a: { x: 0, y: 20, r: -6 }, b: { x: 45, y: 60, r: 0 }, el: <div className="soft-card h-20 w-32 !rounded-2xl p-3"><div className="h-3 w-3 rounded-full bg-pink" /><div className="mt-3 h-1.5 w-16 rounded bg-navy" /><div className="mt-1 h-1.5 w-10 rounded bg-navy/30" /></div> },
  { key: 'star', a: { x: 20, y: 140, r: 30 }, b: { x: 140, y: 60, r: 0 }, el: <Star size={64} fill="#FFE31E" color="#FFE31E" className="drop-shadow-[0_12px_14px_rgba(214,184,0,.4)]" /> },
];
export function StudioVisual() {
  const { active, bind } = useActive();
  return (
    <div {...bind} aria-label="Design studio — hover or tap to rearrange the layout" aria-pressed={active} data-cursor="object" data-cursor-label="Arrange" className="relative mx-auto h-[420px] w-full max-w-[460px] outline-none">
      <div className="dot-field absolute inset-6 rounded-[40px] border-2 border-dashed border-navy/10" />
      <motion.div className="absolute inset-0 flex items-center justify-center" animate={{ opacity: active ? 0 : 1, scale: active ? 0.6 : 1 }}>
        <Mascot pose="scan" className="w-32" />
      </motion.div>
      {STUDIO.map((o, i) => {
        const t = active ? o.b : o.a;
        return (
          <motion.div key={o.key} className="absolute left-1/2 top-1/2" style={{ translateX: '-50%', translateY: '-50%' }}
            animate={{ x: t.x, y: t.y, rotate: t.r }} transition={{ type: 'spring', stiffness: 180, damping: 16, delay: i * 0.03 }}>
            <div className="animate-floaty" style={{ animationDelay: `${i * 0.4}s` }}>{o.el}</div>
          </motion.div>
        );
      })}
    </div>
  );
}

/* 4 — Video: a screen whose play button triggers a mini animation */
export function VideoVisual() {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative mx-auto flex h-[420px] w-full max-w-[480px] items-center justify-center [perspective:1100px]">
      <div className="absolute -left-4 top-6 h-14 w-[120%] -rotate-12 rounded-xl bg-navy/90 shadow-[0_16px_30px_-16px_rgba(30,42,54,.6)]">
        <div className="flex h-full items-center gap-3 px-2">{Array.from({ length: 22 }).map((_, i) => <span key={i} className="h-6 w-5 shrink-0 rounded-sm bg-white/85" />)}</div>
      </div>
      <motion.div className="soft-card soft-float relative w-[88%] p-3" style={{ rotateX: 10, rotateY: -12 }}>
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-linear-to-br from-sky/40 to-ivory">
          <AnimatePresence>
            {playing && (
              <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <motion.span className="clay absolute h-14 w-14 rounded-full bg-yellow" animate={{ x: [20, 200, 300, 60, 20], y: [20, 90, 20, 110, 20] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }} />
                <motion.span className="clay absolute right-8 top-6 h-12 w-12 rounded-xl bg-pink" animate={{ rotate: [0, 180, 360], scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
                <motion.div className="text-depth absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap font-display text-4xl text-navy" animate={{ scale: [0.9, 1.1, 0.9] }} transition={{ repeat: Infinity, duration: 1.2 }}>WAIT, WHAT?</motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.button onClick={() => setPlaying((v) => !v)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPlaying(true); }}
            aria-label={playing ? 'Pause preview' : 'Play preview'} data-cursor="object" data-cursor-label={playing ? 'Pause' : 'Play'}
            className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-pink text-white shadow-[inset_0_3px_0_rgba(255,255,255,.35),inset_0_-8px_14px_rgba(0,0,0,.15),0_18px_30px_-10px_rgba(237,14,95,.6)]"
            animate={{ scale: playing ? 0.7 : 1, opacity: playing ? 0.6 : 1 }} whileHover={{ scale: playing ? 0.75 : 1.1 }}>
            {playing ? <Pause fill="#fff" /> : <Play fill="#fff" className="ml-1" />}
          </motion.button>
        </div>
        <div className="relative mt-3 space-y-1.5">
          {[['#FFE31E', 60], ['#6ED4ED', 80], ['#ED0E5F', 45]].map(([c, w], i) => (
            <div key={i} className="relative h-3 rounded-full bg-navy/[0.06]"><div className="absolute h-full rounded-full" style={{ background: c as string, width: `${w}%`, left: `${i * 8}%` }} /></div>
          ))}
          <motion.div className="absolute -top-1 h-12 w-1 rounded bg-navy" animate={{ left: playing ? ['8%', '92%'] : '30%' }} transition={playing ? { repeat: Infinity, duration: 3, ease: 'linear' } : { duration: 0.3 }} />
        </div>
      </motion.div>
    </div>
  );
}

/* 5 — NFC: click the card to run a tap-to-connect sequence */
export function NfcVisual({ big = false }: { big?: boolean }) {
  const [tapped, setTapped] = useState(false);
  return (
    <div className={`relative mx-auto flex w-full items-center justify-center ${big ? 'h-[460px] max-w-[520px]' : 'h-[420px] max-w-[460px]'}`}>
      <button onClick={() => setTapped((v) => !v)} aria-pressed={tapped} aria-label={tapped ? 'Reset the tap demo' : 'Tap the NFC card'} data-cursor="object" data-cursor-label={tapped ? 'Reset' : 'Tap'} className="relative z-10 rounded-3xl outline-none">
        <motion.div className="soft-card soft-float relative h-44 w-72 p-5 text-left" animate={{ rotate: tapped ? 0 : -8, y: tapped ? 10 : 0 }} whileHover={{ rotate: -3 }} transition={{ type: 'spring', stiffness: 200, damping: 14 }}>
          <div className="clay h-8 w-10 rounded-lg bg-yellow" />
          <Wifi className="absolute right-5 top-5 rotate-90 text-sky" size={30} />
          <div className="absolute bottom-4 left-5"><span className="font-display text-2xl text-navy">TAP <span className="text-pink">ME</span></span></div>
          <span className="clay absolute -right-3 -top-3 h-8 w-8 rounded-full bg-pink" />
        </motion.div>
      </button>
      {tapped && [0, 1, 2].map((i) => <span key={i} className="absolute h-40 w-40 rounded-full border-4" style={{ borderColor: ['#6ED4ED', '#ED0E5F', '#FFE31E'][i], animation: `ring 1.6s ${i * 0.35}s ease-out infinite` }} />)}
      <motion.div className="absolute z-20 h-48 w-24 rounded-[24px] bg-navy p-1.5 shadow-[0_30px_40px_-20px_rgba(30,42,54,.6)]" initial={false}
        animate={tapped ? { x: 70, y: -70, rotate: -12, opacity: 1 } : { x: 200, y: -150, rotate: -30, opacity: 0 }} transition={{ type: 'spring', stiffness: 140, damping: 15 }}>
        <div className="flex h-full items-center justify-center rounded-[18px] bg-sky text-navy"><Check size={28} strokeWidth={4} /></div>
      </motion.div>
      <AnimatePresence>
        {tapped && (
          <motion.div className="soft-card soft-float absolute bottom-2 right-0 z-30 w-56 p-3"
            initial={{ opacity: 0, y: 30, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.8 }} transition={{ delay: 0.45, type: 'spring' }}>
            <div className="flex items-center gap-2">
              <Mascot pose="cool" className="h-11 w-10" shadow={false} follow={false} />
              <div><div className="font-ui text-xs font-bold uppercase text-navy">Your Business</div><div className="font-ui text-[10px] text-navy/55">Digital profile</div></div>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {[Phone, Globe, MessageCircle].map((I, i) => <span key={i} className="clay flex h-8 items-center justify-center rounded-lg text-navy" style={{ background: ['#FFE31E', '#6ED4ED', '#ED0E5F'][i] }}><I size={14} /></span>)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!tapped && <Mascot pose="point" className="absolute bottom-2 left-2 w-24" />}
    </div>
  );
}

export const SERVICE_VISUALS: Record<ServiceId, () => React.JSX.Element> = {
  social: PhoneVisual,
  gbp: PinVisual,
  design: StudioVisual,
  video: VideoVisual,
  nfc: () => <NfcVisual />,
};
