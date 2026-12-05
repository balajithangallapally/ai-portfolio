import { useState } from 'react';
import { PIPELINE_STAGES, PipelineStage, RAG_SAMPLE_QUERIES, RagSampleQuery } from '../data/portfolioData';

interface RagPipelineSectionProps {
  demoExpanded: boolean;
  onToggleDemo: (expanded: boolean) => void;
}

export function RagPipelineSection({ demoExpanded, onToggleDemo }: RagPipelineSectionProps) {
  const [activeStageId, setActiveStageId] = useState<PipelineStage['id']>('02');
  const [selectedQueryId, setSelectedQueryId] = useState<string>(RAG_SAMPLE_QUERIES[0].id);
  const [customQuery, setCustomQuery] = useState<string>('');
  const [activeResult, setActiveResult] = useState<RagSampleQuery>(RAG_SAMPLE_QUERIES[0]);

  const activeStage = PIPELINE_STAGES.find((s) => s.id === activeStageId) ?? PIPELINE_STAGES[1];

  const handleSelectStage = (stage: PipelineStage) => {
    setActiveStageId(stage.id);
  };

  const handleRunSample = (sample: RagSampleQuery) => {
    setSelectedQueryId(sample.id);
    setCustomQuery(sample.query);
    setActiveResult(sample);
    setActiveStageId('04');
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customQuery.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();
    const matched =
      RAG_SAMPLE_QUERIES.find(
        (q) =>
          lower.includes('lip') || lower.includes('vocal') || lower.includes('lstm')
            ? q.id === 'lip-sequence'
            : lower.includes('rrf') || lower.includes('bm25') || lower.includes('hybrid')
              ? q.id === 'rrf-fusion'
              : q.id === 'attention'
      ) ?? RAG_SAMPLE_QUERIES[0];

    setSelectedQueryId(matched.id);
    setActiveResult({
      ...matched,
      query: trimmed,
    });
    setActiveStageId('04');
  };

  const renderHighlightedChunk = (text: string, phrase: string) => {
    const idx = text.indexOf(phrase);
    if (idx === -1) return text;
    const before = text.slice(0, idx);
    const after = text.slice(idx + phrase.length);
    return (
      <>
        {before}
        <span className="bg-dark-primary/20 text-dark-on-primary-container px-1.5 py-0.5 rounded-sm border border-dark-primary/40">
          {phrase}
        </span>
        {after}
      </>
    );
  };

  return (
    <section id="architecture" className="flex flex-col gap-gutter-lg scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
        <div>
          <span className="font-mono text-label-sm text-dark-primary tracking-wider uppercase">
            Retrieval Architecture
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-dark-on-surface mt-1">
            Interactive RAG Pipeline
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <p
            id="pipeline-telemetry"
            className="font-mono text-mono-md text-dark-on-surface-variant glass-panel rounded-full px-4 py-1.5 border border-white/10 tabular-nums"
          >
            {activeStage.telemetry}
          </p>
          <button
            type="button"
            onClick={() => onToggleDemo(!demoExpanded)}
            className="inline-flex items-center gap-1.5 font-mono text-label-sm px-4 py-2 rounded-full bg-dark-primary-container/80 border border-dark-primary/40 text-dark-on-primary-container hover:border-dark-primary transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              {demoExpanded ? 'expand_less' : 'terminal'}
            </span>
            <span>{demoExpanded ? 'Hide Sandbox' : 'Run Live Trace'}</span>
          </button>
        </div>
      </div>

      {/* 4 Floating Angled Glass Layers Connected by Glowing Data-Flow Beams */}
      <div className="pipeline-stage grid grid-cols-1 lg:grid-cols-4 items-stretch gap-gutter-lg py-4">
        {PIPELINE_STAGES.map((stage) => {
          const isActive = stage.id === activeStageId;
          return (
            <button
              key={stage.id}
              type="button"
              data-rag-stage={stage.id}
              onClick={() => handleSelectStage(stage)}
              aria-pressed={isActive}
              className={`pipeline-card relative ${stage.planeClass} ${
                isActive
                  ? 'glass-panel-elevated border-dark-primary/60 shadow-[0_0_32px_rgba(6,182,212,0.18)]'
                  : 'glass-panel border-white/10 hover:border-dark-primary/50'
              } rounded-lg p-gutter-lg text-left transition-colors duration-card-hover ease-card-hover cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary`}
            >
              <span className="font-mono text-label-sm text-dark-primary block mb-2">
                {stage.kicker}
              </span>
              <h3 className="font-headline text-title-md text-dark-on-surface">{stage.title}</h3>
              <p className="font-mono text-mono-md text-dark-on-surface-variant mt-1">
                {stage.subtitle}
              </p>
              {stage.hasBeam && (
                <span
                  className="hidden lg:block absolute top-1/2 -right-6 w-6 data-beam rounded-full pointer-events-none"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Stage Detail Strip + Optional Interactive RAG Trace Sandbox */}
      <div className="glass-panel rounded-lg p-gutter-lg border border-white/10 flex flex-col gap-gutter-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1 max-w-2xl">
            <div className="flex items-center gap-3 font-mono text-label-sm text-dark-primary">
              <span>{activeStage.kicker}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{activeStage.latencyMs}ms stage budget</span>
            </div>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              {activeStage.summary}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm shrink-0">
            {activeStage.parameters.map((param) => (
              <div
                key={param.label}
                className="rounded-md bg-dark-surface/80 border border-white/10 px-3 py-2"
              >
                <span className="block font-mono text-mono-sm text-dark-on-surface-variant">
                  {param.label}
                </span>
                <span className="block font-mono text-label-sm text-dark-on-surface tabular-nums mt-0.5">
                  {param.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {demoExpanded && (
          <div className="pt-4 border-t border-white/10 flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-mono text-label-sm text-dark-primary">
                INTERACTIVE RAG TRACE SANDBOX
              </span>
              <div className="flex flex-wrap gap-2">
                {RAG_SAMPLE_QUERIES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleRunSample(sample)}
                    className={`px-3 py-1 rounded-full font-mono text-label-sm border transition-colors cursor-pointer whitespace-nowrap ${
                      selectedQueryId === sample.id
                        ? 'bg-dark-primary-container text-dark-on-primary-container border-dark-primary/50'
                        : 'bg-dark-surface-container-high text-dark-on-surface-variant border-white/10 hover:text-dark-on-surface'
                    }`}
                  >
                    {sample.sourceDoc}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleCustomSubmit} className="flex flex-col sm:flex-row gap-gutter-sm">
              <input
                type="text"
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                placeholder="Ask the indexed corpus (e.g., How does Hybrid RRF fusion work?)"
                aria-label="RAG query input"
                className="flex-1 rounded-full bg-dark-surface/90 border border-white/15 px-4 py-2.5 font-mono text-mono-md text-dark-on-surface placeholder:text-dark-on-surface-variant/60 focus:outline-none focus:border-dark-primary"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-dark-primary text-dark-on-primary font-body text-label-lg hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  bolt
                </span>
                <span>Execute Pipeline</span>
              </button>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
              {/* Retrieved Evidence Chunk */}
              <div className="rounded-md bg-dark-surface/90 border border-white/10 p-gutter-md flex flex-col gap-2.5">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-mono text-label-sm text-dark-on-surface-variant">
                    {activeResult.sourceDoc}
                  </span>
                  <span className="font-mono text-label-sm text-dark-primary tabular-nums">
                    [{activeResult.pageRef}]
                  </span>
                </div>
                <p className="font-mono text-mono-md text-dark-on-surface-variant leading-relaxed">
                  “{renderHighlightedChunk(activeResult.chunkText, activeResult.highlightPhrase)}”
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  <span>Dense: {activeResult.denseScore.toFixed(2)}</span>
                  <span>BM25: {activeResult.bm25Score.toFixed(1)}</span>
                  <span className="text-dark-primary">
                    Cross-Encoder: {activeResult.rerankScore.toFixed(3)}
                  </span>
                </div>
              </div>

              {/* Grounded Synthesis Output */}
              <div className="rounded-md bg-dark-surface/90 border border-dark-primary/30 p-gutter-md flex flex-col justify-between gap-2.5">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-mono text-label-sm text-dark-primary">
                    VERIFIED GROUNDED SYNTHESIS
                  </span>
                  <span className="font-mono text-label-sm text-success tabular-nums">
                    {activeResult.totalLatencyMs} ms total
                  </span>
                </div>
                <p className="font-body text-body-md text-dark-on-surface leading-relaxed">
                  {activeResult.answer}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
