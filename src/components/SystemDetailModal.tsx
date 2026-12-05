import { useEffect } from 'react';
import { FeaturedSystem } from '../data/portfolioData';

interface SystemDetailModalProps {
  system: FeaturedSystem | null;
  onClose: () => void;
  onLaunchRagDemo: () => void;
}

export function SystemDetailModal({
  system,
  onClose,
  onLaunchRagDemo,
}: SystemDetailModalProps) {
  useEffect(() => {
    if (!system) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [system, onClose]);

  if (!system) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="system-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-panel-elevated rounded-xl max-w-2xl w-full p-gutter-lg md:p-gutter-xl border border-dark-primary/30 flex flex-col gap-gutter-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-gutter-md">
          <div>
            <span className="font-mono text-label-sm text-dark-primary">{system.badge}</span>
            <h3
              id="system-modal-title"
              className="font-headline text-headline-lg-mobile md:text-headline-md text-dark-on-surface mt-1"
            >
              {system.title}
            </h3>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              {system.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close system specifications"
            className="w-9 h-9 rounded-full bg-dark-surface-container-high border border-white/10 text-dark-on-surface-variant hover:text-dark-on-surface flex items-center justify-center cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <p className="font-body text-body-md text-dark-on-surface-variant leading-relaxed">
          {system.overview}
        </p>

        {/* Benchmarks */}
        <div className="grid grid-cols-3 gap-gutter-sm">
          {system.benchmarks.map((metric) => (
            <div
              key={metric.label}
              className="rounded-md bg-dark-surface/90 border border-white/10 p-gutter-md"
            >
              <span className="block font-mono text-mono-sm text-dark-on-surface-variant">
                {metric.label}
              </span>
              <span className="block font-mono text-title-md text-dark-primary tabular-nums mt-1">
                {metric.value}
              </span>
            </div>
          ))}
        </div>

        {/* Architecture Flow */}
        <div className="flex flex-col gap-2">
          <span className="font-mono text-label-sm text-dark-primary">
            SYSTEM PIPELINE FLOW
          </span>
          <ol className="flex flex-col gap-2">
            {system.architectureFlow.map((step, i) => (
              <li
                key={step}
                className="flex items-start gap-3 rounded-md bg-dark-surface/70 border border-white/10 px-3.5 py-2.5 font-body text-body-md text-dark-on-surface"
              >
                <span className="font-mono text-label-sm text-dark-primary tabular-nums pt-0.5">
                  0{i + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Implementation Snippet */}
        <div className="flex flex-col gap-2">
          <span className="font-mono text-label-sm text-dark-on-surface-variant">
            CORE IMPLEMENTATION
          </span>
          <pre className="rounded-md bg-dark-surface border border-white/10 p-gutter-md font-mono text-mono-md text-dark-on-primary-container overflow-x-auto">
            <code>{system.codeSnippet}</code>
          </pre>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-3 border-t border-white/10">
          <div className="flex flex-wrap gap-2">
            {system.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full bg-dark-surface-container-high border border-white/10 font-mono text-label-sm text-dark-on-surface-variant"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {system.liveUrl && (
              <a
                href={system.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-dark-primary text-dark-on-primary font-body text-label-lg hover:brightness-110 transition-all whitespace-nowrap"
              >
                <span>{system.primaryActionLabel}</span>
              </a>
            )}
            {system.isLiveRagDemo && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLaunchRagDemo();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-dark-surface-container-high border border-dark-primary/40 text-dark-primary font-body text-label-lg hover:border-dark-primary cursor-pointer whitespace-nowrap"
              >
                <span>Interactive Trace</span>
              </button>
            )}
            <a
              href={system.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-dark-surface-container-high border border-white/15 text-dark-on-surface font-body text-label-lg hover:border-dark-primary/50 transition-colors whitespace-nowrap"
            >
              <span>View Repository</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
