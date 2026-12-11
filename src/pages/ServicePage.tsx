import { AnimatePresence, motion } from 'framer-motion';
import { Check, MapPin, Star, Clock, Phone, Globe, Gamepad2 } from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Mascot, type Pose } from '../components/characters/Mascot';
import { NfcVisual } from '../components/services/ServiceVisuals';
import { RevealHeadline, Reveal, Tilt } from '../components/ui/Motion';
import { PopButton } from '../components/ui/PopButton';
import { ACCENT_HEX, SERVICES, serviceBySlug, type Service, type ServiceId } from '../data/services';
import { serviceMessage } from '../lib/whatsapp';

const ServiceScene = lazy(() => import('../components/three/Scenes').then((m) => ({ default: m.ServiceScene })));

/** Each service world gets its own soft tint and a different POP pose. */
const THEME: Record<ServiceId, { tint: string; aura: string; pose: Pose; hint?: string }> = {
  social: { tint: 'bg-[#FFF5F8]', aura: 'bg-pink', pose: 'cheer' },
  gbp: { tint: 'bg-[#F2FBFD]', aura: 'bg-sky', pose: 'scan', hint: 'Click the pin to activate it' },
  design: { tint: 'bg-[#FFFCE8]', aura: 'bg-yellow', pose: 'think' },
  video: { tint: 'bg-[#FBF8F5]', aura: 'bg-pink', pose: 'lean', hint: 'Hit the play button' },
  nfc: { tint: 'bg-[#F2FBFD]', aura: 'bg-sky', pose: 'point', hint: 'Tap the card' },
};

export default function ServicePage() {
  const { slug } = useParams();
  const s = serviceBySlug(slug);
  const [active, setActive] = useState(false);
  useEffect(() => setActive(false), [slug]);
  if (!s) return <Navigate to="/services" replace />;
  const t = THEME[s.id];
  const msg = serviceMessage(s.name);

  return (
    <>
      <section className={`relative overflow-hidden ${t.tint} pb-12 pt-28 text-navy md:pb-16 md:pt-36`}>
        <div className={`aura -left-24 top-10 h-96 w-96 ${t.aura}`} aria-hidden />
        <div className="relative mx-auto grid max-w-[1400px] items-center gap-4 px-5 md:px-10 lg:grid-cols-[1.05fr_1fr]">
          <div className="order-2 lg:order-1">
            <Link to="/services" className="font-ui text-xs font-semibold uppercase tracking-[0.3em] text-navy/45 hover:text-pink">Services /</Link>
            <span className="ml-2 font-ui text-xs font-semibold uppercase tracking-[0.3em] text-pink">{s.name}</span>
            <RevealHeadline as="h1" immediate delay={0.2} lines={s.headline} className="text-depth mt-5 text-[12.5vw] md:text-[8vw] lg:text-[5.6vw]" lineClassName={(i) => (i === s.headline.length - 1 && s.headline.length > 1 ? 'text-pink text-depth-pink' : '')} />
            <Reveal delay={0.4}><div className="mt-6 max-w-lg space-y-2 text-lg text-navy/70 md:text-xl">{s.description.map((d) => <p key={d}>{d}</p>)}</div></Reveal>
            <Reveal delay={0.5}><div className="mt-8"><PopButton whatsapp={msg} variant="pink" size="lg">{s.cta}</PopButton></div></Reveal>
          </div>
          <div className="relative order-1 h-[46svh] min-h-[340px] lg:order-2 lg:h-[600px]">
            <Suspense fallback={null}><ServiceScene id={s.id} className="h-full w-full" active={active} onActivate={() => setActive((v) => !v)} /></Suspense>
            <div className="pointer-events-none absolute bottom-2 left-0 w-[26%] max-w-[150px]"><Mascot pose={active ? 'cheer' : t.pose} className="w-full" /></div>
            {t.hint && (
              <button onClick={() => setActive((v) => !v)} className="glass absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1.5 font-ui text-[11px] font-bold uppercase tracking-widest text-navy">
                {active ? 'Reset' : t.hint}
              </button>
            )}
            <AnimatePresence>{active && s.id === 'gbp' && <ProfileCard />}</AnimatePresence>
            <AnimatePresence>{active && s.id === 'nfc' && <TapProfile />}</AnimatePresence>
          </div>
        </div>
      </section>

      {s.id === 'nfc' && <HowItWorks />}
      {s.list && <Included s={s} />}
      <ServiceCTA s={s} msg={msg} />
      <OtherWorlds current={s.id} />
    </>
  );
}

const chip = (c: string) => ({ background: c });
function ProfileCard() {
  return (
    <motion.div initial={{ opacity: 0, y: 30, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.9 }} transition={{ type: 'spring', stiffness: 220, damping: 18 }}
      className="soft-card soft-float absolute bottom-4 right-2 w-[260px] p-4 md:right-6">
      <div className="h-16 rounded-2xl bg-linear-to-br from-pink to-[#ff6b9c]" />
      <div className="mt-3 font-ui text-base font-bold">Your Business</div>
      <div className="mt-1 flex items-center gap-1 text-yellow">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill="currentColor" stroke="none" />)}</div>
      <div className="mt-2 space-y-1.5 font-ui text-xs font-medium text-navy/60">
        <div className="flex items-center gap-2"><MapPin size={13} /> Category · Your area</div>
        <div className="flex items-center gap-2"><Clock size={13} /> Opening hours</div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1.5">{[Phone, Globe, MapPin].map((I, i) => <span key={i} className="clay flex h-8 items-center justify-center rounded-lg" style={chip(['#6ED4ED', '#FFE31E', '#ED0E5F'][i])}><I size={14} /></span>)}</div>
      <p className="mt-2 text-center font-ui text-[10px] uppercase tracking-widest text-navy/40">Illustrative profile</p>
    </motion.div>
  );
}

function TapProfile() {
  return (
    <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ delay: 0.5, type: 'spring' }}
      className="soft-card soft-float absolute bottom-6 right-2 w-56 p-3 md:right-6">
      <div className="flex items-center gap-2"><span className="clay flex h-9 w-9 items-center justify-center rounded-full bg-sky"><Check size={18} strokeWidth={3} /></span><div><div className="font-ui text-xs font-bold uppercase">Connected!</div><div className="font-ui text-[10px] text-navy/55">Digital profile opened</div></div></div>
      <div className="mt-2 grid grid-cols-3 gap-1.5">{[Phone, Globe, MapPin].map((I, i) => <span key={i} className="clay flex h-8 items-center justify-center rounded-lg" style={chip(['#FFE31E', '#6ED4ED', '#ED0E5F'][i])}><I size={14} /></span>)}</div>
    </motion.div>
  );
}

function Included({ s }: { s: Service }) {
  return (
    <section className="relative bg-white px-5 py-24 md:px-10 md:py-32">
      <div className="mx-auto grid max-w-[1300px] gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <RevealHeadline lines={[s.listTitle!.toUpperCase()]} className="text-depth text-[13vw] text-navy md:text-8xl" />
          <Mascot pose="lean" className="mt-8 hidden w-40 lg:block" />
        </div>
        <ul className="grid gap-5 sm:grid-cols-2">
          {s.list!.map((item, i) => (
            <motion.li key={item} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-10%' }}
              transition={{ type: 'spring', stiffness: 180, damping: 18, delay: i * 0.06 }} className={i === s.list!.length - 1 && s.list!.length % 2 ? 'sm:col-span-2' : ''}>
              <Tilt max={8} className="soft-card group relative h-full p-7" data-cursor="pop">
                <span className="clay absolute -right-2 -top-2 flex h-11 w-11 items-center justify-center rounded-2xl font-ui text-sm font-bold transition-transform group-hover:rotate-12 group-hover:scale-110" style={{ background: ACCENT_HEX[(['yellow', 'sky', 'pink'] as const)[i % 3]], color: i % 3 === 2 ? '#fff' : '#1E2A36' }}>0{i + 1}</span>
                <span className="clay mb-6 flex h-10 w-10 items-center justify-center rounded-full bg-[#F2FBFD] text-pink"><Check size={20} strokeWidth={3} /></span>
                {s.listDetails?.[i] ? (
                  <>
                    <h3 className="font-display text-3xl leading-none text-navy md:text-4xl">{item}</h3>
                    <p className="mt-3 text-base text-navy/65 md:text-lg">{s.listDetails[i]}</p>
                  </>
                ) : (
                  <p className="font-body text-xl font-bold leading-tight text-navy md:text-2xl">{item}</p>
                )}
              </Tilt>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const STEPS = [
  { n: '01', t: 'TAP', d: 'Bring your phone close to the NFC product.', c: '#FFE31E' },
  { n: '02', t: 'CONNECT', d: 'Your digital profile opens.', c: '#6ED4ED' },
  { n: '03', t: 'SAVE', d: 'Share your details without the paper chase.', c: '#ED0E5F' },
];
function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-[#FBF8F5] px-5 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1300px]">
        <RevealHeadline lines={['HOW DOES IT WORK?']} className="text-depth text-[12vw] text-navy md:text-8xl" />
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
          <ol className="space-y-5">
            {STEPS.map((s, i) => (
              <motion.li key={s.n} initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12, type: 'spring' }}
                className="soft-card flex items-center gap-5 p-6">
                <span className="clay flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-3xl" style={{ background: s.c, color: i === 2 ? '#fff' : '#1E2A36' }}>{s.n}</span>
                <div><h3 className="font-display text-4xl text-navy">{s.t}</h3><p className="mt-1 text-lg text-navy/65">{s.d}</p></div>
              </motion.li>
            ))}
          </ol>
          <div className="soft-card !rounded-[44px]"><NfcVisual big /></div>
        </div>
      </div>
    </section>
  );
}

function ServiceCTA({ s, msg }: { s: Service; msg: string }) {
  return (
    <section className="relative overflow-hidden bg-[#FFFBE3] px-5 py-20 md:px-10">
      <div className="mx-auto flex max-w-[1300px] flex-col items-start justify-between gap-8 md:flex-row md:items-center">
        <div className="flex items-center gap-5">
          <Mascot pose="cheer" className="w-24 shrink-0" />
          <p className="text-depth font-display text-5xl text-navy md:text-7xl">{s.cta}</p>
        </div>
        <div className="flex flex-col items-start gap-3">
          <PopButton whatsapp={msg} variant="pink" size="lg">LET'S MAKE SOMETHING POP!</PopButton>
          <Link to="/game" className="flex items-center gap-2 font-ui text-sm font-semibold text-navy/70 underline decoration-pink decoration-2 underline-offset-4 hover:text-pink"><Gamepad2 size={16} /> Not sure? Play the Mini Marketing Game</Link>
        </div>
      </div>
    </section>
  );
}

function OtherWorlds({ current }: { current: ServiceId }) {
  return (
    <nav aria-label="Other services" className="bg-white px-5 py-14 md:px-10">
      <div className="mx-auto max-w-[1300px]">
        <p className="font-ui text-xs font-semibold uppercase tracking-[0.3em] text-navy/45">Visit another world</p>
        <ul className="mt-4 flex flex-wrap gap-3">
          {SERVICES.filter((x) => x.id !== current).map((x) => (
            <li key={x.id}>
              <Link to={`/services/${x.slug}`} className="soft-card group flex items-center gap-2 !rounded-full px-4 py-2.5 font-ui text-sm font-semibold text-navy transition hover:-translate-y-1">
                <span className="h-3 w-3 rounded-full transition-transform group-hover:scale-150" style={{ background: ACCENT_HEX[x.accent] }} />{x.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
