import { FEATURED_SYSTEMS, FeaturedSystem } from '../data/portfolioData';

export type BackendStatus = 'waking' | 'online';

export interface ServerStatusMap {
  'rag-copilot': BackendStatus;
  autoinsight: BackendStatus;
}

interface FeaturedSystemsSectionProps {
  onInspectSystem: (system: FeaturedSystem) => void;
  serverStatus: ServerStatusMap;
}

export function FeaturedSystemsSection({
  onInspectSystem,
  serverStatus,
}: FeaturedSystemsSectionProps) {
  const getBadgeClasses = (variant: FeaturedSystem['badgeVariant']) => {
    if (variant === 'primary') {
      return 'bg-dark-primary-container text-dark-on-primary-container border border-dark-primary/30';
    }
    if (variant === 'secondary') {
      return 'bg-dark-surface-container-high text-dark-secondary border border-dark-secondary/35';
    }
    return 'bg-dark-surface-container-high text-dark-on-surface-variant border border-white/15';
  };

  const renderServerBadge = (id: FeaturedSystem['id']) => {
    if (id !== 'rag-copilot' && id !== 'autoinsight') return null;
    const status = serverStatus[id];
    const isOnline = status === 'online';

    return (
      <span
        role="status"
        aria-live="polite"
        className={`inline-flex items-center gap-1.5 font-mono text-mono-sm px-2.5 py-0.5 rounded-full border whitespace-nowrap shrink-0 transition-colors duration-state-change ${
          isOnline
            ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400'
            : 'bg-amber-500/10 border-amber-500/35 text-amber-400'
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            isOnline ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'
          }`}
          aria-hidden="true"
        />
        <span>{isOnline ? 'API Online' : 'Waking Server...'}</span>
      </span>
    );
  };

  const renderMiniPreview = (id: FeaturedSystem['id']) => {
    switch (id) {
      case 'rag-copilot':
        return (
          <div className="rounded-md bg-dark-surface/90 border border-white/10 p-gutter-md shadow-[0_16px_32px_rgba(0,0,0,0.6)] flex flex-col gap-2.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-mono text-label-sm text-dark-on-surface-variant">
                attention_paper.pdf
              </span>
              <span className="font-mono text-label-sm text-dark-primary tabular-nums">
                [p. 14 · sim 0.91]
              </span>
            </div>
            <p className="font-mono text-mono-md text-dark-on-surface-variant leading-relaxed">
              “Multi-head attention allows the model to jointly attend to information from{' '}
              <span className="bg-dark-primary/20 text-dark-on-primary-container px-1.5 py-0.5 rounded-sm border border-dark-primary/40">
                different representation subspaces
              </span>
              .”
            </p>
          </div>
        );

      case 'visual-vocaliser':
        return (
          <div className="rounded-md bg-dark-surface/90 border border-white/10 p-gutter-md shadow-[0_16px_32px_rgba(0,0,0,0.6)] grid grid-cols-2 items-center gap-gutter-md">
            <svg viewBox="0 0 120 72" className="w-full h-16" aria-label="Facial landmark lip mesh">
              <path
                d="M16 36 Q40 16 60 22 Q80 16 104 36 Q80 56 60 52 Q40 56 16 36 Z"
                fill="none"
                stroke="#6366F1"
                strokeWidth="1.5"
                strokeOpacity="0.7"
              />
              <path
                d="M26 36 Q60 28 94 36 Q60 44 26 36 Z"
                fill="rgba(6,182,212,0.14)"
                stroke="#06B6D4"
                strokeWidth="1.5"
              />
              <circle cx="16" cy="36" r="2.5" fill="#06B6D4" />
              <circle cx="60" cy="22" r="2.5" fill="#8083FF" />
              <circle cx="104" cy="36" r="2.5" fill="#06B6D4" />
              <circle cx="60" cy="52" r="2.5" fill="#8083FF" />
              <circle cx="40" cy="31" r="2" fill="#ACEDFF" />
              <circle cx="80" cy="31" r="2" fill="#ACEDFF" />
            </svg>
            <div className="flex items-end justify-end gap-1.5 h-16 px-2" aria-hidden="true">
              <span className="w-1.5 h-5 rounded-full bg-dark-secondary/60" />
              <span className="w-1.5 h-10 rounded-full bg-dark-primary/70" />
              <span className="w-1.5 h-14 rounded-full bg-dark-primary" />
              <span className="w-1.5 h-8 rounded-full bg-dark-secondary" />
              <span className="w-1.5 h-12 rounded-full bg-dark-primary/80" />
              <span className="w-1.5 h-6 rounded-full bg-dark-secondary/60" />
              <span className="w-1.5 h-9 rounded-full bg-dark-primary/60" />
            </div>
          </div>
        );

      case 'autoinsight':
        return (
          <div className="rounded-md bg-dark-surface/90 border border-white/10 p-gutter-md shadow-[0_16px_32px_rgba(0,0,0,0.6)] flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-label-sm text-dark-on-surface-variant">
                Feature Importance (SHAP)
              </span>
              <span className="font-mono text-label-sm text-dark-primary tabular-nums">
                R² = 0.94
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-label-sm text-dark-on-surface-variant w-24 shrink-0">
                  tenure_mos
                </span>
                <div className="h-2 flex-1 rounded-full bg-dark-surface-container-high overflow-hidden">
                  <div className="h-full w-[86%] rounded-full bg-dark-primary" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-label-sm text-dark-on-surface-variant w-24 shrink-0">
                  usage_freq
                </span>
                <div className="h-2 flex-1 rounded-full bg-dark-surface-container-high overflow-hidden">
                  <div className="h-full w-[64%] rounded-full bg-dark-secondary" />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-label-sm text-dark-on-surface-variant w-24 shrink-0">
                  ticket_cnt
                </span>
                <div className="h-2 flex-1 rounded-full bg-dark-surface-container-high overflow-hidden">
                  <div className="h-full w-[42%] rounded-full bg-dark-primary/60" />
                </div>
              </div>
            </div>
          </div>
        );

      case 'grocery-api':
        return (
          <div className="rounded-md bg-dark-surface/90 border border-white/10 p-gutter-md shadow-[0_16px_32px_rgba(0,0,0,0.6)] flex flex-col gap-2.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-mono text-label-sm text-dark-primary">
                POST /api/v1/orders
              </span>
              <span className="font-mono text-label-sm text-success tabular-nums">
                201 CREATED
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-label-sm text-dark-on-surface-variant">
              <span className="px-2.5 py-1 rounded-sm bg-dark-surface-container-high border border-white/10">
                products (PK)
              </span>
              <span className="text-dark-primary" aria-hidden="true">
                →
              </span>
              <span className="px-2.5 py-1 rounded-sm bg-dark-surface-container-high border border-white/10">
                order_items (FK)
              </span>
              <span className="text-dark-primary" aria-hidden="true">
                →
              </span>
              <span className="px-2.5 py-1 rounded-sm bg-dark-surface-container-high border border-white/10">
                orders
              </span>
            </div>
          </div>
        );
    }
  };

  return (
    <section id="systems" className="flex flex-col gap-gutter-xl scroll-mt-24">
      <div className="flex flex-col gap-gutter-sm">
        <span className="font-mono text-label-sm text-dark-primary tracking-wider uppercase">
          Production &amp; Research Builds
        </span>
        <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-on-surface">
          Featured AI Systems
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
        {FEATURED_SYSTEMS.map((system) => (
          <div key={system.id} className="tilt-card-wrapper flex">
            <article
              data-tilt-card
              className="parallax-card relative w-full tilt-card-3d glass-panel rounded-lg p-gutter-lg md:p-gutter-xl flex flex-col justify-between gap-gutter-lg group hover:border-dark-primary/45 transition-colors duration-card-hover ease-card-hover"
            >
              <div className="flex flex-col gap-gutter-md" style={{ transformStyle: 'preserve-3d' }}>
                <div className="flex items-start justify-between gap-gutter-md">
                  <div>
                    <h3 className="font-headline text-headline-md text-dark-on-surface">
                      {system.title}
                    </h3>
                    <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                      {system.subtitle}
                    </p>
                  </div>
                  <div className="tilt-layer-badge flex flex-col items-end gap-1.5 shrink-0">
                    <span
                      className={`font-mono text-label-sm px-3 py-1 rounded-full whitespace-nowrap shrink-0 ${getBadgeClasses(
                        system.badgeVariant
                      )}`}
                    >
                      {system.badge}
                    </span>
                    {renderServerBadge(system.id)}
                  </div>
                </div>

                <div className="tilt-layer-preview">{renderMiniPreview(system.id)}</div>

                <div className="tilt-layer-tags flex flex-wrap gap-2">
                  {system.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-dark-surface-container-high border border-white/10 font-mono text-label-sm text-dark-on-surface-variant"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <footer className="flex items-center justify-between gap-gutter-lg pt-4 border-t border-white/10">
                <div className="flex items-center gap-gutter-lg">
                  {system.liveUrl ? (
                    <a
                      href={system.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-body text-label-lg text-dark-primary hover:underline whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {system.primaryActionIcon}
                      </span>
                      <span>{system.primaryActionLabel}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onInspectSystem(system)}
                      className="inline-flex items-center gap-1.5 font-body text-label-lg text-dark-primary hover:underline cursor-pointer whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        {system.primaryActionIcon}
                      </span>
                      <span>{system.primaryActionLabel}</span>
                    </button>
                  )}

                  <a
                    href={system.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-body text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      code
                    </span>
                    <span>GitHub</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => onInspectSystem(system)}
                  className="font-mono text-label-sm text-dark-on-surface-variant hover:text-dark-primary transition-colors cursor-pointer whitespace-nowrap"
                >
                  Specs →
                </button>
              </footer>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
