import { useState } from 'react';
import { STACK_TIERS, StackTier } from '../data/portfolioData';

export function TechStackSection() {
  const [selectedTech, setSelectedTech] = useState<{
    name: string;
    role: string;
    usedIn: string[];
    tier: string;
  } | null>(null);

  const getTierBorder = (tier: StackTier) => {
    if (tier.accentTone === 'primary') return 'glass-panel-elevated border-dark-primary/35';
    if (tier.accentTone === 'secondary') return 'glass-panel border-white/15';
    return 'glass-panel border-white/10';
  };

  const getKickerColor = (tier: StackTier) => {
    if (tier.accentTone === 'primary') return 'text-dark-primary';
    if (tier.accentTone === 'secondary') return 'text-dark-secondary';
    return 'text-dark-on-surface-variant';
  };

  const getChipStyle = (tier: StackTier, isSelected: boolean) => {
    if (isSelected) {
      return 'bg-dark-primary text-dark-on-primary border-dark-primary shadow-[0_0_16px_rgba(6,182,212,0.4)]';
    }
    if (tier.accentTone === 'primary') {
      return 'bg-dark-primary-container/70 border-dark-primary/40 text-dark-on-primary-container hover:border-dark-primary';
    }
    if (tier.accentTone === 'secondary') {
      return 'bg-dark-surface-container-high border-white/15 text-dark-on-surface hover:border-dark-secondary/60';
    }
    return 'bg-dark-surface-container-high border-white/10 text-dark-on-surface-variant hover:text-dark-on-surface hover:border-white/25';
  };

  return (
    <section id="stack" className="flex flex-col gap-gutter-xl scroll-mt-24">
      <div className="flex flex-col gap-gutter-sm">
        <span className="font-mono text-label-sm text-dark-primary tracking-wider uppercase">
          Layered Infrastructure
        </span>
        <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-on-surface">
          Isometric Tech Stack Topology
        </h2>
      </div>

      {/* 3 Stacked Tilted Isometric Glass Planes with Vertical Glowing Connectors */}
      <div
        className="relative max-w-4xl mx-auto w-full flex flex-col items-center"
        style={{ perspective: '1400px' }}
      >
        {STACK_TIERS.map((tier, index) => (
          <div key={tier.id} className="w-full flex flex-col items-center">
            <div
              data-iso-tier={tier.id}
              className={`w-full iso-tier-plane ${getTierBorder(
                tier
              )} rounded-lg p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-md ${
                tier.zIndexClass
              }`}
            >
              <div>
                <span className={`font-mono text-label-sm block ${getKickerColor(tier)}`}>
                  {tier.tierLabel}
                </span>
                <h3 className="font-headline text-headline-md text-dark-on-surface mt-1">
                  {tier.title}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {tier.items.map((item) => {
                  const isSelected = selectedTech?.name === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() =>
                        setSelectedTech((prev) =>
                          prev?.name === item.name
                            ? null
                            : { ...item, tier: tier.title }
                        )
                      }
                      aria-pressed={isSelected}
                      className={`px-3.5 py-1.5 rounded-full border font-mono text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap ${getChipStyle(
                        tier,
                        isSelected
                      )}`}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {index < STACK_TIERS.length - 1 && (
              <div className="w-3/4 flex justify-between px-8 h-10" aria-hidden="true">
                <div className="h-full vertical-beam" />
                <div className="h-full vertical-beam" />
                <div className="h-full vertical-beam" />
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedTech && (
        <div className="max-w-4xl mx-auto w-full glass-panel rounded-lg px-gutter-lg py-gutter-md border border-dark-primary/35 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 font-mono text-label-sm text-dark-primary">
              <span>{selectedTech.name}</span>
              <span aria-hidden="true">·</span>
              <span className="text-dark-on-surface-variant">{selectedTech.tier}</span>
            </div>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              {selectedTech.role}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">Applied in:</span>
            <span className="font-mono text-label-sm text-dark-on-surface">
              {selectedTech.usedIn.join(' · ')}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
