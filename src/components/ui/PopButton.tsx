import { motion, useMotionValue, useSpring } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useRef, useState, type ReactNode, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { useFinePointer, useReducedMotion } from '../../lib/hooks';
import { whatsappUrl } from '../../lib/whatsapp';

type Variant = 'pink' | 'navy' | 'white' | 'yellow' | 'sky';

/** Soft-3D "clay" buttons: tinted body, top highlight, coloured ambient shadow. */
const styles: Record<Variant, string> = {
  pink: 'bg-pink text-white shadow-[inset_0_2px_0_rgba(255,255,255,.35),inset_0_-6px_12px_rgba(0,0,0,.12),0_14px_28px_-12px_rgba(237,14,95,.75)] hover:shadow-[inset_0_2px_0_rgba(255,255,255,.35),inset_0_-6px_12px_rgba(0,0,0,.12),0_20px_36px_-12px_rgba(237,14,95,.8)]',
  navy: 'bg-navy text-white shadow-[inset_0_2px_0_rgba(255,255,255,.18),inset_0_-6px_12px_rgba(0,0,0,.2),0_14px_28px_-12px_rgba(30,42,54,.6)]',
  white: 'bg-white text-navy ring-1 ring-navy/10 shadow-[inset_0_2px_0_#fff,inset_0_-6px_12px_rgba(30,42,54,.06),0_12px_26px_-12px_rgba(30,42,54,.35)]',
  yellow: 'bg-yellow text-navy shadow-[inset_0_2px_0_rgba(255,255,255,.6),inset_0_-6px_12px_rgba(0,0,0,.06),0_14px_28px_-12px_rgba(214,184,0,.8)]',
  sky: 'bg-sky text-navy shadow-[inset_0_2px_0_rgba(255,255,255,.6),inset_0_-6px_12px_rgba(0,0,0,.06),0_14px_28px_-12px_rgba(58,159,184,.8)]',
};

interface Props {
  children: ReactNode;
  variant?: Variant;
  to?: string;
  state?: unknown;
  href?: string;
  /** Opens MarketingPop's WhatsApp. `true` uses the default message; a string prefills that message. */
  whatsapp?: boolean | string;
  onClick?: (e: MouseEvent) => void;
  type?: 'button' | 'submit';
  size?: 'md' | 'lg';
  className?: string;
  icon?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
}

export function PopButton({ children, variant = 'pink', to, state, href, whatsapp, onClick, type = 'button', size = 'md', className = '', icon, disabled, ariaLabel }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 15 });
  const sy = useSpring(y, { stiffness: 220, damping: 15 });
  const [bursts, setBursts] = useState<number[]>([]);

  const move = (e: React.PointerEvent) => {
    if (!fine || reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.22);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
  };
  const leave = () => { x.set(0); y.set(0); };
  const click = (e: MouseEvent) => {
    if (!reduced) setBursts((b) => [...b, Date.now()]);
    onClick?.(e);
  };

  const link = whatsapp ? whatsappUrl(typeof whatsapp === 'string' ? whatsapp : undefined) : href;
  const lead = whatsapp && !icon ? <MessageCircle size={size === 'lg' ? 19 : 17} /> : null;
  const pad = size === 'lg' ? 'px-7 py-4 text-[15px] md:text-base' : 'px-5 py-3 text-[13px] md:text-sm';
  const inner = (
    <motion.span
      ref={ref}
      style={{ x: sx, y: sy }}
      onPointerMove={move}
      onPointerLeave={leave}
      whileHover={reduced ? undefined : { y: -2 }}
      whileTap={{ scale: 0.95, y: 1 }}
      className={`group relative inline-flex select-none items-center gap-2.5 rounded-full font-ui font-bold uppercase tracking-wide transition-shadow duration-300 ${styles[variant]} ${pad} ${disabled ? 'opacity-50' : ''} ${className}`}
      data-cursor="pop"
    >
      {lead && <span className="relative z-10">{lead}</span>}
      <span className="relative z-10">{children}</span>
      {icon && <span className="relative z-10 transition-transform duration-300 group-hover:translate-x-1">{icon}</span>}
      {bursts.map((id) => <Burst key={id} onDone={() => setBursts((b) => b.filter((v) => v !== id))} />)}
    </motion.span>
  );

  if (to) return <Link to={to} state={state} onClick={click} aria-label={ariaLabel} className="inline-block rounded-full">{inner}</Link>;
  if (link) return <a href={link} target="_blank" rel="noopener noreferrer" onClick={click} aria-label={ariaLabel ?? (whatsapp ? `${typeof children === 'string' ? children : 'Contact us'} — opens WhatsApp` : undefined)} className="inline-block rounded-full">{inner}</a>;
  return (
    <button type={type} onClick={click} disabled={disabled} aria-label={ariaLabel} className="inline-block rounded-full disabled:cursor-not-allowed">
      {inner}
    </button>
  );
}

const BURST_COLORS = ['#FFE31E', '#6ED4ED', '#ED0E5F'];
function Burst({ onDone }: { onDone: () => void }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-0">
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 h-2.5 w-2.5 rounded-full shadow-sm"
            style={{ background: BURST_COLORS[i % 3] }}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: Math.cos(a) * 64, y: Math.sin(a) * 42, scale: 0.2, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={i === 0 ? onDone : undefined}
          />
        );
      })}
    </span>
  );
}
