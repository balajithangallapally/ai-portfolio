import { useEffect } from 'react';
import { FEATURED_SYSTEMS, PROFILE } from '../data/portfolioData';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-panel-elevated rounded-xl max-w-3xl w-full p-gutter-lg md:p-gutter-xl border border-dark-primary/30 flex flex-col gap-gutter-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-gutter-md border-b border-white/10 pb-4">
          <div>
            <span className="font-mono text-label-sm text-dark-primary">CURRICULUM VITAE</span>
            <h2
              id="resume-modal-title"
              className="font-headline text-headline-md text-dark-on-surface mt-1"
            >
              {PROFILE.name} — {PROFILE.role}
            </h2>
            <p className="font-mono text-label-sm text-dark-on-surface-variant mt-1">
              {PROFILE.email} · {PROFILE.location}
            </p>
          </div>
          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-dark-primary text-dark-on-primary font-body text-label-lg hover:brightness-110 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                print
              </span>
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="w-9 h-9 rounded-full bg-dark-surface-container-high border border-white/10 text-dark-on-surface-variant hover:text-dark-on-surface flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-md">
          <div>
            <h3 className="font-mono text-label-sm text-dark-primary mb-2">TECHNICAL SUMMARY</h3>
            <p className="font-body text-body-md text-dark-on-surface-variant leading-relaxed">
              AI Engineer &amp; Data Scientist focused on production Retrieval-Augmented Generation (RAG), multimodal sequence modeling (CNN + LSTM), AutoML explainability (SHAP), and high-throughput Python APIs (FastAPI, Flask, SQLAlchemy, Qdrant).
            </p>
          </div>

          <div>
            <h3 className="font-mono text-label-sm text-dark-primary mb-2">
              FEATURED ENGINEERING SYSTEMS
            </h3>
            <div className="flex flex-col gap-3">
              {FEATURED_SYSTEMS.map((sys) => (
                <div
                  key={sys.id}
                  className="rounded-md bg-dark-surface/80 border border-white/10 p-gutter-md flex flex-col gap-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-headline text-title-md text-dark-on-surface">
                      {sys.title} — {sys.subtitle}
                    </span>
                    <span className="font-mono text-label-sm text-dark-primary">
                      {sys.tags.join(' · ')}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    {sys.overview}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-label-sm text-dark-primary mb-2">CORE STACK</h3>
            <p className="font-mono text-mono-md text-dark-on-surface-variant">
              AI &amp; Modeling: LLMs, RAG, AI Agents, PyTorch, Scikit-learn · Backend &amp; APIs: Python, FastAPI, Flask, Pydantic, SQLAlchemy · Data &amp; Cloud: MySQL, Qdrant, Git, Render, Hugging Face
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
