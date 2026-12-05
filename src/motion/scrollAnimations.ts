import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScrollAnimations(): () => void {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;

  if (prefersReducedMotion) {
    return () => {};
  }

  const cleanupCallbacks: Array<() => void> = [];

  const ctx = gsap.context(() => {
    // 1. Hero Entrance: staggered fade-and-rise reveal on initial load
    const heroItems = gsap.utils.toArray<HTMLElement>('[data-hero-reveal]');
    if (heroItems.length > 0) {
      gsap.from(heroItems, {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.11,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
      });
    }

    // 3. RAG Pipeline Z-Depth Flow: scrubbed depth offsets + glowing activation
    const ragStages = gsap.utils.toArray<HTMLElement>('[data-rag-stage]');
    if (ragStages.length > 0) {
      const yOffsets = [32, 46, 26, 54];
      const zOffsets = [-70, -40, -90, -55];

      ragStages.forEach((stage, index) => {
        gsap.fromTo(
          stage,
          {
            y: yOffsets[index % yOffsets.length],
            z: zOffsets[index % zOffsets.length],
            opacity: 0.55,
          },
          {
            y: 0,
            z: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#architecture',
              start: `top ${88 - index * 5}%`,
              end: `top ${42 - index * 4}%`,
              scrub: 0.8,
              toggleClass: { targets: stage, className: 'is-scroll-active' },
            },
          }
        );
      });
    }

    // 4. Featured Systems Cards: scroll entrance + 3D tilt physics via gsap.quickTo
    const tiltCards = gsap.utils.toArray<HTMLElement>('[data-tilt-card]');
    if (tiltCards.length > 0) {
      gsap.from(tiltCards, {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: {
          trigger: '#systems',
          start: 'top 80%',
          once: true,
        },
      });

      if (!isTouchDevice) {
        tiltCards.forEach((card) => {
          const rotateXTo = gsap.quickTo(card, 'rotateX', {
            duration: 0.35,
            ease: 'power3.out',
          });
          const rotateYTo = gsap.quickTo(card, 'rotateY', {
            duration: 0.35,
            ease: 'power3.out',
          });

          const onMouseMove = (event: MouseEvent) => {
            const rect = card.getBoundingClientRect();
            const relX = (event.clientX - rect.left) / rect.width - 0.5;
            const relY = (event.clientY - rect.top) / rect.height - 0.5;

            rotateXTo(-relY * 10);
            rotateYTo(relX * 10);
          };

          const onMouseLeave = () => {
            rotateXTo(0);
            rotateYTo(0);
          };

          card.addEventListener('mousemove', onMouseMove);
          card.addEventListener('mouseleave', onMouseLeave);

          cleanupCallbacks.push(() => {
            card.removeEventListener('mousemove', onMouseMove);
            card.removeEventListener('mouseleave', onMouseLeave);
          });
        });
      }
    }

    // 5. Isometric 3-Tier Tech Stack: scrubbed expansion & isometric settle
    const isoTiers = gsap.utils.toArray<HTMLElement>('[data-iso-tier]');
    if (isoTiers.length === 3) {
      const stackTl = gsap.timeline({
        scrollTrigger: {
          trigger: '#stack',
          start: 'top 85%',
          end: 'center 52%',
          scrub: 0.9,
        },
      });

      // Start compressed together with steeper tilt, expand vertically and settle into isometric planes
      stackTl.fromTo(
        isoTiers[0],
        { y: 42, rotateX: 28, rotateY: -12, opacity: 0.65 },
        { y: 0, rotateX: 14, rotateY: -5, opacity: 1, ease: 'power2.out' },
        0
      );

      stackTl.fromTo(
        isoTiers[1],
        { y: 12, rotateX: 26, rotateY: -10, opacity: 0.65 },
        { y: 0, rotateX: 14, rotateY: -5, opacity: 1, ease: 'power2.out' },
        0.06
      );

      stackTl.fromTo(
        isoTiers[2],
        { y: -24, rotateX: 24, rotateY: -8, opacity: 0.65 },
        { y: 0, rotateX: 14, rotateY: -5, opacity: 1, ease: 'power2.out' },
        0.12
      );
    }
  });

  return () => {
    cleanupCallbacks.forEach((fn) => fn());
    ctx.revert();
  };
}
