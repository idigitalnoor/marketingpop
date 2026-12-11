import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, ExternalLink, Send } from 'lucide-react';
import { lazy, Suspense, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Mascot } from '../components/characters/Mascot';
import { FAQ } from '../components/home/FAQ';
import { RevealHeadline, Reveal } from '../components/ui/Motion';
import { PopButton } from '../components/ui/PopButton';
import { NEEDS } from '../data/services';
import { openWhatsApp, whatsappUrl } from '../lib/whatsapp';

const ContactScene = lazy(() => import('../components/three/Scenes').then((m) => ({ default: m.ContactScene })));

const BUBBLES = ['A big project?', 'A small business?', 'Just exploring?', "Whatever it is, let's talk."];
const BUBBLE_BG = ['bg-yellow', 'bg-sky', 'bg-white', 'bg-pink text-white'];

type Errors = Partial<Record<'name' | 'business' | 'need', string>>;

export default function Contact() {
  const [params] = useSearchParams();
  const initialNeed = params.get('need');
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [needs, setNeeds] = useState<string[]>(initialNeed && NEEDS.some((n) => n.id === initialNeed) ? [initialNeed] : []);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [sentUrl, setSentUrl] = useState<string | null>(null);
  const [bubbles, setBubbles] = useState<{ id: number; i: number }[]>([]);
  const n = useRef(0);
  const nameRef = useRef<HTMLInputElement>(null);
  const bizRef = useRef<HTMLInputElement>(null);
  const needRef = useRef<HTMLDivElement>(null);

  const ping = () => {
    const i = n.current++ % BUBBLES.length;
    const id = Date.now() + Math.random();
    setBubbles((b) => [...b.slice(-3), { id, i }]);
    setTimeout(() => setBubbles((b) => b.filter((x) => x.id !== id)), 3200);
  };

  const toggleNeed = (id: string) => {
    setNeeds((cur) => {
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      if (id === 'unsure') return ['unsure'];
      return [...cur.filter((x) => x !== 'unsure'), id];
    });
    setErrors((e) => ({ ...e, need: undefined }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (name.trim().length < 2) errs.name = 'Tell us your name so we know who we\'re talking to.';
    if (business.trim().length < 2) errs.business = 'Tell us your business name.';
    if (needs.length === 0) errs.need = 'Pick at least one thing we can help with.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      if (errs.name) nameRef.current?.focus();
      else if (errs.business) bizRef.current?.focus();
      else needRef.current?.querySelector('button')?.focus();
      return;
    }
    const labels = NEEDS.filter((x) => needs.includes(x.id)).map((x) => x.label);
    const text = [
      'Hi MarketingPop! 👋',
      '',
      `Name: ${name.trim()}`,
      `Business: ${business.trim()}`,
      `I need help with: ${labels.join(', ')}`,
      message.trim() ? '' : null,
      message.trim() ? `Message: ${message.trim()}` : null,
    ].filter((l) => l !== null).join('\n');
    setSentUrl(whatsappUrl(text));
    openWhatsApp(text);
  };

  const field = 'w-full rounded-2xl border-0 bg-[#F6F8FA] px-4 py-3.5 font-body text-lg font-semibold text-navy shadow-[inset_0_2px_6px_rgba(30,42,54,.08)] ring-1 ring-navy/5 placeholder:text-navy/35 transition focus:bg-white focus:shadow-[0_10px_24px_-12px_rgba(237,14,95,.45)] focus:outline-none focus:ring-2 focus:ring-pink';
  const Err = ({ id, msg }: { id: string; msg?: string }) => (
    <AnimatePresence>{msg && (
      <motion.p id={id} role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 flex items-center gap-1.5 font-ui text-sm font-bold text-pink">
        <AlertCircle size={16} /> {msg}
      </motion.p>
    )}</AnimatePresence>
  );

  return (
    <>
      <section className="relative overflow-hidden bg-white pb-20 pt-28 text-navy md:pb-28 md:pt-36">
        <div className="aura -left-24 top-20 h-96 w-96 bg-sky" aria-hidden /><div className="aura right-0 bottom-10 h-96 w-96 bg-pink !opacity-20" aria-hidden />
        <div className="relative mx-auto grid max-w-[1400px] gap-10 px-5 md:px-10 lg:grid-cols-2">
          {/* left — headline + communicator */}
          <div>
            <RevealHeadline as="h1" immediate delay={0.2} lines={['GOT AN IDEA?', "WE'RE ALL EARS."]} className="text-depth text-[15vw] md:text-[9vw] lg:text-[6.6vw]" lineClassName={(i) => (i === 1 ? 'text-pink text-depth-pink' : '')} />
            <Reveal delay={0.4}>
              <div className="mt-5 max-w-md space-y-1 text-lg text-navy/70">
                <p>A big project? A small business? Just exploring?</p>
                <p>Whatever it is, let's talk.</p>
                <p className="pt-2 font-ui text-sm font-bold uppercase tracking-widest text-pink">No complicated forms. No marketing jargon. Just a conversation.</p>
              </div>
            </Reveal>
            <div className="relative mt-4 h-[360px] md:h-[420px]">
              <Suspense fallback={<div className="flex h-full items-center justify-center"><Mascot pose="cool" className="w-40" /></div>}>
                <ContactScene className="h-full w-full" onDevice={ping} />
              </Suspense>
              <div className="pointer-events-none absolute right-[8%] top-[6%] flex w-56 flex-col items-end gap-2" aria-live="polite">
                <AnimatePresence>
                  {bubbles.map((b) => (
                    <motion.span key={b.id} layout initial={{ opacity: 0, scale: 0.3, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, y: -30, scale: 0.8 }}
                      className={`clay rounded-2xl rounded-br-none px-4 py-2 font-ui text-sm font-bold text-navy ${BUBBLE_BG[b.i]}`}>{BUBBLES[b.i]}</motion.span>
                  ))}
                </AnimatePresence>
              </div>
              <button onClick={ping} className="absolute bottom-0 left-1/2 -translate-x-1/2 glass rounded-full px-4 py-2 font-ui text-xs font-bold uppercase tracking-widest text-navy">
                Ping the communicator
              </button>
            </div>
          </div>

          {/* right — the form */}
          <div className="lg:pt-8">
            <AnimatePresence mode="wait">
              {sentUrl ? (
                <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="soft-card soft-float !rounded-[36px] bg-[#FFFBE3] p-8 text-navy md:p-10">
                  <motion.div animate={{ y: [0, -24, 0], rotate: [0, -10, 10, 0] }} transition={{ duration: 0.7 }}><Mascot pose="cheer" className="w-28" /></motion.div>
                  <p className="mt-4 font-display text-5xl">LET'S MAKE IT HAPPEN!</p>
                  <p className="mt-3 text-lg font-semibold">WhatsApp should have opened with your message ready to send.</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <PopButton href={sentUrl} variant="pink" icon={<ExternalLink size={16} />}>Open WhatsApp again</PopButton>
                    <PopButton variant="white" onClick={() => setSentUrl(null)}>Edit message</PopButton>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate className="soft-card soft-float relative !rounded-[36px] p-6 text-navy md:p-10" aria-describedby="form-note">
                  <div className="space-y-6">
                    <div>
                      <label htmlFor="c-name" className="mb-2 block font-ui text-sm font-bold uppercase tracking-widest text-navy/70">Name <span className="text-pink">*</span></label>
                      <input id="c-name" ref={nameRef} className={field} value={name} onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: undefined })); }} placeholder="Your name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined} />
                      <Err id="e-name" msg={errors.name} />
                    </div>
                    <div>
                      <label htmlFor="c-biz" className="mb-2 block font-ui text-sm font-bold uppercase tracking-widest text-navy/70">Business name <span className="text-pink">*</span></label>
                      <input id="c-biz" ref={bizRef} className={field} value={business} onChange={(e) => { setBusiness(e.target.value); setErrors((x) => ({ ...x, business: undefined })); }} placeholder="Your business name" autoComplete="organization" aria-invalid={!!errors.business} aria-describedby={errors.business ? 'e-biz' : undefined} />
                      <Err id="e-biz" msg={errors.business} />
                    </div>
                    <fieldset>
                      <legend className="mb-3 font-ui text-sm font-bold uppercase tracking-widest text-navy/70">What do you need help with? <span className="text-pink">*</span></legend>
                      <div ref={needRef} className="flex flex-wrap gap-2" aria-describedby={errors.need ? 'e-need' : undefined}>
                        {NEEDS.map((o) => {
                          const on = needs.includes(o.id);
                          return (
                            <motion.button type="button" key={o.id} onClick={() => toggleNeed(o.id)} aria-pressed={on} whileTap={{ scale: 0.92 }}
                              className={`flex items-center gap-1.5 rounded-full px-4 py-2 font-ui text-sm font-bold transition ${on ? 'clay bg-pink text-white' : 'bg-[#F6F8FA] text-navy ring-1 ring-navy/5 hover:bg-yellow/40'}`}>
                              {on && <Check size={14} strokeWidth={3.5} />}{o.label}
                            </motion.button>
                          );
                        })}
                      </div>
                      <Err id="e-need" msg={errors.need} />
                    </fieldset>
                    <div>
                      <label htmlFor="c-msg" className="mb-2 block font-ui text-sm font-bold uppercase tracking-widest text-navy/70">Short message <span className="font-medium normal-case tracking-normal text-navy/45">(optional)</span></label>
                      <textarea id="c-msg" rows={4} maxLength={600} className={`${field} resize-none`} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us a little about your idea" />
                    </div>
                  </div>
                  <div className="mt-8 flex flex-col items-start gap-3">
                    <PopButton type="submit" variant="pink" size="lg" icon={<Send size={18} />}>LET'S MAKE IT HAPPEN!</PopButton>
                    <p id="form-note" className="font-ui text-xs font-semibold text-navy/50">Sends your details as a WhatsApp message — nothing is stored on this site. Prefer to skip the form? <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="text-pink underline underline-offset-2">Chat with us on WhatsApp</a>.</p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
      <FAQ tone="tint" />
    </>
  );
}
