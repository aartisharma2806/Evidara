import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { BookOpen, FileText, Quote, Scale } from 'lucide-react';
import { DemoBanner } from '@/components/common/DemoBanner';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import type { AppShellOutletContext } from '@/layouts/AppShell';
import { SAMPLE_EVIDENCE_CLAIMS } from '@/lib/demoData';
import { cn } from '@/lib/utils';

export function EvidenceAnalysisPage() {
  const { searchQuery } = useOutletContext<AppShellOutletContext>();
  const query = searchQuery.trim().toLowerCase();

  const filteredClaims = SAMPLE_EVIDENCE_CLAIMS.filter((claim) => {
    if (!query) return true;
    return (
      claim.claimStatement.toLowerCase().includes(query) ||
      claim.paperTitle.toLowerCase().includes(query) ||
      claim.dataset.toLowerCase().includes(query) ||
      claim.methodology.toLowerCase().includes(query)
    );
  });

  const [selectedId, setSelectedId] = useState<string>(
    SAMPLE_EVIDENCE_CLAIMS[0].id,
  );

  const activeClaim =
    filteredClaims.find((c) => c.id === selectedId) ?? filteredClaims[0] ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Evidence Analysis"
        description="Inspect extracted scientific claims alongside their experimental parameters and verbatim source passages."
        badgeText="Claim-to-Passage Traceability"
      />

      <DemoBanner description="Extracted claim records and verbatim passage links below are Phase 2 UI reference previews. Automated PDF parsing and NLP claim extraction are deferred to Phase 3+." />

      {filteredClaims.length === 0 || !activeClaim ? (
        <EmptyState
          icon={Scale}
          title="No matching evidence claims"
          description="Clear the navbar search query to inspect all reference claim-to-passage traces."
          phaseLabel="Filtered"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Claim Index */}
          <div className="space-y-2.5 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
              Extracted Claims ({filteredClaims.length})
            </p>
            <div className="space-y-2.5">
              {filteredClaims.map((claim) => {
                const isSelected = claim.id === activeClaim.id;
                return (
                  <button
                    key={claim.id}
                    type="button"
                    onClick={() => setSelectedId(claim.id)}
                    className={cn(
                      'w-full rounded-lg border p-4 text-left transition-colors',
                      isSelected
                        ? 'border-[#347F76] bg-[#E8F2EF]/40'
                        : 'border-[#E6EBE8] bg-white hover:border-[#D7E0DC]',
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-semibold text-[#347F76]">
                        {claim.citationSection}
                      </span>
                      <span className="font-mono text-[11px] text-[#718096]">
                        p. {claim.citationPage}
                      </span>
                    </div>
                    <p className="text-sm font-medium leading-snug text-[#202C35]">
                      {claim.claimStatement}
                    </p>
                    <p className="mt-2 truncate text-xs text-[#718096]">
                      {claim.paperTitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Structured Experimental Details + Verbatim Passage Citation */}
          <div className="lg:col-span-7 space-y-5">
            <div className="rounded-lg border border-[#E6EBE8] bg-white p-6 space-y-6">
              <div className="space-y-2 border-b border-[#E6EBE8] pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#347F76]">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    {activeClaim.paperTitle}
                  </span>
                  <Badge variant="demo">Preview Record</Badge>
                </div>
                <h2 className="text-lg font-semibold leading-snug text-[#202C35]">
                  {activeClaim.claimStatement}
                </h2>
              </div>

              <dl className="grid gap-4 sm:grid-cols-2 text-sm">
                <div className="sm:col-span-2 rounded-md bg-[#F7F9F8] p-3.5">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
                    Research Question
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#202C35]">
                    {activeClaim.researchQuestion}
                  </dd>
                </div>

                <div className="rounded-md border border-[#E6EBE8] p-3.5">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
                    Dataset
                  </dt>
                  <dd className="mt-1 text-sm text-[#202C35]">
                    {activeClaim.dataset}
                  </dd>
                </div>

                <div className="rounded-md border border-[#E6EBE8] p-3.5">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
                    Sample Size
                  </dt>
                  <dd className="mt-1 font-mono text-sm text-[#202C35]">
                    {activeClaim.sampleSize}
                  </dd>
                </div>

                <div className="sm:col-span-2 rounded-md border border-[#E6EBE8] p-3.5">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
                    Methodology
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#202C35]">
                    {activeClaim.methodology}
                  </dd>
                </div>

                <div className="rounded-md border border-[#E6EBE8] p-3.5">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
                    Evaluation Metrics
                  </dt>
                  <dd className="mt-1 text-sm text-[#202C35]">
                    {activeClaim.evaluationMetrics}
                  </dd>
                </div>

                <div className="rounded-md border border-[#E6EBE8] p-3.5">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
                    Reported Results
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-[#202C35]">
                    {activeClaim.reportedResults}
                  </dd>
                </div>
              </dl>

              {/* Verbatim Source Passage Citation */}
              <div className="space-y-2.5 border-t border-[#E6EBE8] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#202C35]">
                    <Quote className="h-3.5 w-3.5 text-[#347F76]" aria-hidden="true" />
                    Passage-Level Citation
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#347F76]">
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    {activeClaim.citationSection} · Page {activeClaim.citationPage}
                  </span>
                </div>
                <blockquote className="rounded-lg border-l-2 border-[#347F76] bg-[#E8F2EF]/40 px-4 py-3.5 text-sm leading-relaxed text-[#202C35]">
                  {activeClaim.verbatimPassage}
                </blockquote>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
