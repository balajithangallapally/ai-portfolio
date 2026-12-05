import { PROFILE } from '../data/portfolioData';

interface NavbarProps {
  onOpenResume: () => void;
}

export function Navbar({ onOpenResume }: NavbarProps) {
  return (
    <header className="sticky top-4 z-50 px-gutter-md md:px-gutter-lg max-w-[1280px] mx-auto no-print">
      <nav
        aria-label="Primary Navigation"
        className="glass-panel-elevated rounded-full px-gutter-md md:px-gutter-lg py-3 flex items-center justify-between gap-gutter-md"
      >
        {/* Monogram Logo */}
        <a
          href="#top"
          className="inline-flex items-center gap-3 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary rounded-full pr-2 shrink-0"
        >
          <span className="w-9 h-9 rounded-full bg-dark-primary-container border border-dark-primary/40 flex items-center justify-center font-mono text-label-sm text-dark-primary group-hover:border-dark-primary transition-colors duration-state-change">
            <span>{PROFILE.initials}</span>
          </span>
          <span className="hidden sm:inline font-mono text-label-sm text-dark-on-surface tracking-wider whitespace-nowrap">
            {PROFILE.name}
          </span>
        </a>

        {/* Center Section Links */}
        <div className="hidden md:flex items-center gap-gutter-xl">
          <a
            href="#systems"
            className="font-body text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Systems
          </a>
          <a
            href="#architecture"
            className="font-body text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Architecture
          </a>
          <a
            href="#stack"
            className="font-body text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Stack
          </a>
          <a
            href="#contact"
            className="font-body text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Contact
          </a>
        </div>

        {/* Right Actions: Resume PDF + Social Icons */}
        <div className="flex items-center gap-gutter-sm shrink-0">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub Profile"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container/70 border border-white/10 text-dark-on-surface-variant hover:text-dark-primary hover:border-dark-primary/50 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
          </a>

          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn Profile"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-dark-surface-container/70 border border-white/10 text-dark-on-surface-variant hover:text-dark-primary hover:border-dark-primary/50 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
          </a>

          <button
            type="button"
            onClick={onOpenResume}
            className="inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-full bg-dark-primary text-dark-on-primary font-body text-label-lg shadow-[0_0_24px_rgba(6,182,212,0.4)] hover:brightness-110 active:scale-[0.98] transition-transform duration-state-change ease-state-change cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              description
            </span>
            <span>Resume PDF</span>
          </button>
        </div>
      </nav>
    </header>
  );
}
