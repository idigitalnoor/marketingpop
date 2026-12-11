import { useEffect, useState } from 'react';

function useMedia(query: string, fallback = false) {
  const [match, setMatch] = useState(() => (typeof window === 'undefined' ? fallback : window.matchMedia(query).matches));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}

export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)');
export const useIsDesktop = () => useMedia('(min-width: 1024px)');

let webglCache: boolean | null = null;
export function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement('canvas');
    webglCache = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    webglCache = false;
  }
  return webglCache;
}

/** Normalised pointer position (-1..1) shared across the app (read by the 3D scenes each frame). */
export const pointer = { x: 0, y: 0 };

/**
 * Elements that turn toward the pointer. Their transform is written directly, at most once per
 * frame, and only while they are on screen. (Writing CSS variables on <html> instead forces a
 * style recalculation of the whole page on every mouse move — that made scrolling feel heavy.)
 */
const followers = new Map<HTMLElement, boolean>();
const followIO = typeof window !== 'undefined' && 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => entries.forEach((e) => followers.has(e.target as HTMLElement) && followers.set(e.target as HTMLElement, e.isIntersecting)))
  : null;
let raf = 0;
function applyFollow() {
  raf = 0;
  const t = `rotateY(${(pointer.x * 16).toFixed(2)}deg) rotateX(${(pointer.y * 8).toFixed(2)}deg)`;
  followers.forEach((onScreen, el) => { if (onScreen) el.style.transform = t; });
}
export function registerFollower(el: HTMLElement) {
  followers.set(el, false);
  followIO?.observe(el);
  return () => { followers.delete(el); followIO?.unobserve(el); };
}

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      if (!raf && followers.size) raf = requestAnimationFrame(applyFollow);
    },
    { passive: true },
  );
}
