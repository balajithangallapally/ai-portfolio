import { useState } from 'react';
import { PROFILE } from '../data/portfolioData';

interface FooterSectionProps {
  onOpenResume: () => void;
}

export function FooterSection({ onOpenResume }: FooterSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(PROFILE.email).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <footer
      id="contact"
      className="glass-panel-elevated rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg border-white/10 scroll-mt-24 no-print"
    >
      <div className="flex flex-col gap-2">
        <span className="font-mono text-label-sm text-dark-primary">
          {PROFILE.name.toUpperCase()} · {PROFILE.location.toUpperCase()}
        </span>
        <h2 className="font-headline text-headline-md text-dark-on-surface">
          Let’s build intelligent systems together.
        </h2>
        <p className="font-body text-body-md text-dark-on-surface-variant">
          Open to AI Engineer, ML Engineer, and Data Science opportunities.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-sm">
        <button
          type="button"
          onClick={handleCopyEmail}
          className="inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-full bg-dark-surface-container/80 border border-white/15 text-dark-on-surface font-mono text-label-sm hover:border-dark-primary/60 transition-colors duration-state-change cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px] text-dark-primary" aria-hidden="true">
            {copied ? 'check' : 'content_copy'}
          </span>
          <span>{copied ? `Copied: ${PROFILE.email}` : 'Copy Email'}</span>
        </button>

        <a
          href={PROFILE.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-dark-surface-container/80 border border-white/10 font-body text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface hover:border-white/25 transition-colors duration-state-change whitespace-nowrap"
        >
          GitHub
        </a>

        <a
          href={PROFILE.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-dark-surface-container/80 border border-white/10 font-body text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface hover:border-white/25 transition-colors duration-state-change whitespace-nowrap"
        >
          LinkedIn
        </a>

        <button
          type="button"
          onClick={onOpenResume}
          className="inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-full bg-dark-primary text-dark-on-primary font-body text-label-lg shadow-[0_0_24px_rgba(6,182,212,0.4)] hover:brightness-110 active:scale-[0.98] transition-transform duration-state-change ease-state-change cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            download
          </span>
          <span>Resume PDF</span>
        </button>
      </div>
    </footer>
  );
}
