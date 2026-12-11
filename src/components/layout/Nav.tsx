import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, X, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { SERVICES, ACCENT_HEX } from '../../data/services';
import { Logo } from '../ui/Logo';
import { PopButton } from '../ui/PopButton';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/contact', label: 'Contact' },
];

export function Nav() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const last = useRef(0);
  const ddRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); setDd(false); }, [pathname]);
  useEffect(() => {
    // Once per frame at most, and React only re-renders when a value actually flips.
    let raf = 0;
    const st = { hidden: false, scrolled: window.scrollY > 20 };
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const h = y > 240 && y > last.current && !open;
      const s = y > 20;
      if (h !== st.hidden) { st.hidden = h; setHidden(h); }
      if (s !== st.scrolled) { st.scrolled = s; setScrolled(s); }
      last.current = y;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); cancelAnimationFrame(raf); };
  }, [open]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ddRef.current && !ddRef.current.contains(e.target as Node)) setDd(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setDd(false); setOpen(false); } };
    document.addEventListener('click', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', esc); };
  }, []);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);

  const isActive = (to: string) => (to === '/' ? pathname === '/' : to === '/services' ? pathname.startsWith('/services') : pathname.startsWith(to));

  return (
    <>
      <motion.header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4" animate={{ y: hidden ? -110 : 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
        <nav aria-label="Main" className={`glass mx-auto flex max-w-[1400px] items-center justify-between gap-3 rounded-full py-2 pl-5 pr-2 transition-shadow md:pl-7 ${scrolled ? 'shadow-[0_10px_40px_-12px_rgba(30,42,54,.25)]' : ''}`}>
          <Link to="/" aria-label="MarketingPop home" className="shrink-0 rounded-lg py-1"><Logo className="h-6 md:h-7" /></Link>

          <ul className="relative hidden items-center gap-1 rounded-full bg-navy/[0.05] p-1 lg:flex" onMouseLeave={() => setHover(null)}>
            {LINKS.map((l) => {
              const active = isActive(l.to);
              const lit = hover ? hover === l.to : active;
              const inner = (
                <>
                  {lit && <motion.span layoutId="nav-blob" className="absolute inset-0 rounded-full bg-white shadow-[0_4px_14px_-4px_rgba(30,42,54,.25)]" transition={{ type: 'spring', stiffness: 420, damping: 32 }} />}
                  <span className={`relative z-10 flex items-center gap-1 ${active ? 'text-pink' : 'text-navy'}`}>
                    {l.label}
                    {l.to === '/services' && <ChevronDown size={14} className={`transition-transform ${dd ? 'rotate-180' : ''}`} />}
                  </span>
                </>
              );
              const cls = 'relative block rounded-full px-5 py-2 font-ui text-[13px] font-semibold tracking-wide';
              return (
                <li key={l.to} onMouseEnter={() => setHover(l.to)} className="relative">
                  {l.to === '/services' ? (
                    <div ref={ddRef}>
                      <button className={cls} aria-expanded={dd} aria-haspopup="true" onClick={(e) => { e.stopPropagation(); setDd((v) => !v); }} onMouseEnter={() => setDd(true)}>{inner}</button>
                      <AnimatePresence>{dd && <ServicesPanel onClose={() => setDd(false)} />}</AnimatePresence>
                    </div>
                  ) : (
                    <NavLink to={l.to} className={cls} onMouseEnter={() => setDd(false)}>{inner}</NavLink>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <div className="hidden md:block"><PopButton whatsapp variant="pink">LET'S MAKE SOMETHING POP!</PopButton></div>
            <button className="clay flex h-12 w-12 items-center justify-center rounded-full bg-yellow text-navy lg:hidden" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </nav>
      </motion.header>
      <AnimatePresence>{open && <MobileMenu isActive={isActive} />}</AnimatePresence>
    </>
  );
}

function ServicesPanel({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }} transition={{ duration: 0.2 }}
      className="soft-card absolute left-1/2 top-[calc(100%+14px)] w-[min(560px,90vw)] -translate-x-1/2 p-3"
      onMouseLeave={onClose}
    >
      <div className="mb-2 flex items-center justify-between px-3 pt-1 font-ui text-[10px] font-bold uppercase tracking-[0.25em] text-navy/45"><span>Our services</span><span>05</span></div>
      <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {SERVICES.map((s, i) => (
          <motion.li key={s.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.035 }}>
            <Link to={`/services/${s.slug}`} className="group flex items-center gap-3 rounded-2xl p-3 transition hover:bg-navy/[0.04]" onClick={onClose}>
              <span className="clay flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-ui text-xs font-bold text-navy transition-transform group-hover:-rotate-6 group-hover:scale-110" style={{ background: ACCENT_HEX[s.accent] }}>0{i + 1}</span>
              <span className="font-ui text-sm font-semibold leading-tight text-navy">{s.name}</span>
              <ArrowUpRight size={16} className="ml-auto text-pink opacity-0 transition group-hover:opacity-100" />
            </Link>
          </motion.li>
        ))}
        <li>
          <Link to="/services" className="flex items-center gap-3 rounded-2xl bg-navy/[0.04] p-3 font-ui text-sm font-bold text-pink" onClick={onClose}>All services <ArrowUpRight size={16} className="ml-auto" /></Link>
        </li>
      </ul>
    </motion.div>
  );
}

function MobileMenu({ isActive }: { isActive: (to: string) => boolean }) {
  const big = (to: string) => `font-display text-6xl ${isActive(to) ? 'text-pink' : 'text-navy'}`;
  return (
    <motion.div className="fixed inset-0 z-40 overflow-y-auto bg-white px-6 pb-10 pt-28"
      initial={{ clipPath: 'circle(0% at calc(100% - 44px) 44px)' }} animate={{ clipPath: 'circle(150% at calc(100% - 44px) 44px)' }} exit={{ clipPath: 'circle(0% at calc(100% - 44px) 44px)' }}
      transition={{ duration: 0.5, ease: [0.7, 0, 0.3, 1] }}>
      <div className="aura -right-20 top-20 h-72 w-72 bg-pink" aria-hidden />
      <div className="aura -left-20 bottom-20 h-72 w-72 bg-sky" aria-hidden />
      <ul className="relative space-y-1">
        {[{ to: '/', label: 'Home' }, { to: '/about', label: 'About' }].map((l, i) => (
          <motion.li key={l.to} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.05 }}><Link to={l.to} className={big(l.to)}>{l.label}</Link></motion.li>
        ))}
        <motion.li initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}>
          <Link to="/services" className={big('/services')}>Services</Link>
          <ul className="mt-3 space-y-2.5 border-l-2 border-navy/10 pl-4">
            {SERVICES.map((s) => (
              <li key={s.id}><Link to={`/services/${s.slug}`} className="flex items-center gap-2 font-ui text-base font-semibold text-navy"><span className="h-2.5 w-2.5 rounded-full" style={{ background: ACCENT_HEX[s.accent] }} />{s.name}</Link></li>
            ))}
          </ul>
        </motion.li>
        <motion.li initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}><Link to="/contact" className={big('/contact')}>Contact</Link></motion.li>
      </ul>
      <div className="relative mt-10 flex flex-col items-start gap-4">
        <PopButton whatsapp variant="pink" size="lg">LET'S MAKE SOMETHING POP!</PopButton>
        <PopButton to="/game" variant="white">Play the marketing game</PopButton>
      </div>
    </motion.div>
  );
}
