import { useEffect, useRef, useState } from 'react';

interface HeroSectionProps {
  onLaunchRagDemo: () => void;
}

export function HeroSection({ onLaunchRagDemo }: HeroSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setParallaxOffset({ x, y });
  };

  const handleMouseLeave = () => {
    setParallaxOffset({ x: 0, y: 0 });
  };

  return (
    <section className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-gutter-xl min-h-[540px]">
      {/* Left/Center Typography (7 columns) */}
      <div className="lg:col-span-7 flex flex-col items-start gap-gutter-lg z-10">
        {/* Status Chip */}
        <div
          data-hero-reveal
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-dark-surface-container/80 backdrop-blur-md border border-dark-primary/35 font-mono text-label-sm text-dark-primary"
        >
          <span
            className="w-2 h-2 rounded-full bg-dark-primary shadow-[0_0_8px_#06B6D4]"
            aria-hidden="true"
          />
          <span>AVAILABLE FOR AI / ML ROLES</span>
        </div>

        {/* Hero Headline */}
        <h1
          data-hero-reveal
          className="font-display text-display-lg-mobile md:text-display-lg text-dark-on-surface text-balance"
        >
          Aspiring AI Engineer | LLMs, RAG, AI Agents &amp; Deep Learning
        </h1>

        {/* Concise 2-line Bio */}
        <p
          data-hero-reveal
          className="font-body text-body-lg text-dark-on-surface-variant text-pretty max-w-prose"
        >
          Engineering source-cited retrieval pipelines, multimodal neural architectures, and scalable ML backends with measurable accuracy and sub-second latency.
        </p>

        {/* Dual CTA Buttons */}
        <div data-hero-reveal className="flex flex-wrap items-center gap-gutter-md pt-2">
          <a
            href="#systems"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-full bg-dark-primary text-dark-on-primary font-body text-label-lg shadow-[0_0_28px_rgba(6,182,212,0.38)] hover:brightness-110 active:scale-[0.98] transition-transform duration-state-change ease-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>Explore Systems</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_downward
            </span>
          </a>

          <button
            type="button"
            onClick={onLaunchRagDemo}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 rounded-full bg-dark-surface-container/70 backdrop-blur-md border border-white/10 text-dark-on-surface font-body text-label-lg hover:border-dark-primary/60 hover:bg-dark-surface-container-high transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[18px] text-dark-primary" aria-hidden="true">
              hub
            </span>
            <span>Live RAG Demo</span>
          </button>
        </div>
      </div>

      {/* Visual Depth Layer: Unobstructed Viewport Frame for 3D Holographic AI Robot Head (5 columns) */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label="3D Holographic AI Robot Head Viewport"
        className="lg:col-span-5 relative h-[380px] md:h-[460px] flex items-center justify-center"
      >
        {/* Soft Indigo & Cyan Radial Atmospheric Glow behind 3D Robot Head */}
        <div
          className="absolute inset-0 rounded-full cyan-spot-glow blur-2xl pointer-events-none"
          aria-hidden="true"
        />

        {/* Floating Monospace Coordinate Tags framing the 3D Holographic AI Robot Head */}
        <div
          style={{
            transform: `translate3d(${parallaxOffset.x * 18}px, ${parallaxOffset.y * 18}px, 0)`,
          }}
          className="absolute top-6 right-2 md:right-4 glass-panel rounded-full px-3 py-1 border border-dark-primary/30 transition-transform duration-150 ease-out pointer-events-none"
        >
          <span className="font-mono text-label-sm text-dark-primary tabular-nums">
            [0.84, -0.12, 0.91]
          </span>
        </div>

        <div
          style={{
            transform: `translate3d(${parallaxOffset.x * 12}px, ${parallaxOffset.y * 12}px, 0)`,
          }}
          className="absolute bottom-10 left-0 md:left-2 glass-panel rounded-full px-3 py-1 border border-white/10 transition-transform duration-150 ease-out pointer-events-none"
        >
          <span className="font-mono text-label-sm text-dark-on-surface-variant tabular-nums">
            [-0.43, 0.77, 0.19]
          </span>
        </div>

        <div
          style={{
            transform: `translate3d(${parallaxOffset.x * 24}px, ${parallaxOffset.y * 24}px, 0)`,
          }}
          className="absolute top-1/2 -right-2 glass-panel rounded-full px-3 py-1 border border-white/10 transition-transform duration-150 ease-out pointer-events-none"
        >
          <span className="font-mono text-label-sm text-dark-secondary tabular-nums">
            cos_sim: 0.942
          </span>
        </div>
      </div>
    </section>
  );
}
