import { MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SERVICES } from '../../data/services';
import { whatsappUrl } from '../../lib/whatsapp';
import { Logo } from '../ui/Logo';

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-white text-navy">
      <div className="border-y border-navy/5 bg-ivory/50 py-4" aria-hidden>
        <div className="flex w-max animate-marquee whitespace-nowrap font-display text-3xl text-navy/80 md:text-4xl">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k} className="flex">
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="mx-6 flex items-center gap-6">MAKE YOUR BRAND THE MAIN <span className="text-pink">CHARACTER</span> <span className="inline-block h-3 w-3 rounded-full bg-yellow" /></span>
              ))}
            </span>
          ))}
        </div>
      </div>
      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
        <div>
          <Logo className="h-8" />
          <p className="mt-5 max-w-sm text-navy/65">We turn ideas into attention, attention into engagement, and engagement into business growth.</p>
          <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-pink/10 px-4 py-2 font-ui text-sm font-semibold text-pink transition hover:bg-pink hover:text-white">
            <MessageCircle size={16} /> Chat with us on WhatsApp
          </a>
        </div>
        <nav aria-label="Footer">
          <p className="mb-3 font-ui text-[11px] font-bold uppercase tracking-[0.25em] text-navy/45">Explore</p>
          <ul className="space-y-2 font-ui font-medium">
            <li><Link className="hover:text-pink" to="/">Home</Link></li>
            <li><Link className="hover:text-pink" to="/about">About</Link></li>
            <li><Link className="hover:text-pink" to="/contact">Contact</Link></li>
            <li><Link className="hover:text-pink" to="/game">Mini Marketing Game</Link></li>
          </ul>
        </nav>
        <div>
          <p className="mb-3 font-ui text-[11px] font-bold uppercase tracking-[0.25em] text-navy/45">Services</p>
          <ul className="space-y-2 font-ui font-medium">
            {SERVICES.map((s) => <li key={s.id}><Link className="hover:text-pink" to={`/services/${s.slug}`}>{s.name}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-2 border-t border-navy/10 px-6 py-6 font-ui text-xs text-navy/50 md:px-10">
        <span>© {new Date().getFullYear()} MarketingPop</span>
        <span>LET'S MAKE YOUR BRAND UNMISSABLE.</span>
      </div>
    </footer>
  );
}
