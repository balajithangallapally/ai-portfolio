import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export interface SmoothScrollController {
  lenis: Lenis | null;
  raf: (timeSeconds: number) => void;
  scrollTo: (target: string | HTMLElement | number) => void;
  destroy: () => void;
}

export function initSmoothScroll(): SmoothScrollController {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    return {
      lenis: null,
      raf: () => {},
      scrollTo: (target) => {
        if (typeof target === 'string') {
          const el = document.querySelector(target);
          el?.scrollIntoView({ behavior: 'auto', block: 'start' });
        } else if (target instanceof HTMLElement) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
        } else if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: 'auto' });
        }
      },
      destroy: () => {},
    };
  }

  const lenis = new Lenis({
    lerp: 0.08,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
  });

  const handleScroll = () => {
    ScrollTrigger.update();
  };

  lenis.on('scroll', handleScroll);

  // Intercept in-page anchor clicks so Lenis handles smooth navigation cleanly
  const handleAnchorClick = (event: MouseEvent) => {
    const anchor = (event.target as HTMLElement | null)?.closest('a[href^="#"]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    const targetEl = document.querySelector<HTMLElement>(href);
    if (!targetEl) return;

    event.preventDefault();
    lenis.scrollTo(targetEl, { offset: -84 });
  };

  document.addEventListener('click', handleAnchorClick);

  return {
    lenis,
    raf: (timeSeconds: number) => {
      lenis.raf(timeSeconds * 1000);
    },
    scrollTo: (target) => {
      lenis.scrollTo(target, { offset: -84 });
    },
    destroy: () => {
      document.removeEventListener('click', handleAnchorClick);
      lenis.off('scroll', handleScroll);
      lenis.destroy();
    },
  };
}
