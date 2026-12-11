import Lenis from 'lenis';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from '../../lib/hooks';

let lenis: Lenis | null = null;

/** Lenis smooth scrolling (off for reduced motion) + scroll-to-top on route change. */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const { pathname } = useLocation();

  useEffect(() => {
    if (reduced) return;
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    let raf = 0;
    const loop = (t: number) => { lenis?.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); lenis = null; };
  }, [reduced]);

  useEffect(() => { resetScroll(); }, [pathname]);

  return null;
}

export function resetScroll() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}

/** Mounted inside each page (after the exit transition), so new pages always start at the top. */
export function ScrollTopOnMount() {
  useEffect(() => { resetScroll(); }, []);
  return null;
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -20 });
  else el.scrollIntoView({ behavior: 'smooth' });
}
