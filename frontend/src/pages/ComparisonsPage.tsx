import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { GitCompare } from 'lucide-react';
import { DemoBanner } from '@/components/common/DemoBanner';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import type { AppShellOutletContext } from '@/layouts/AppShell';
import {
  SAMPLE_CONTRADICTIONS,
  SAMPLE_METHODOLOGY_ROWS,
} from '@/lib/demoData';
import type { ConflictClassification } from '@/types/research';

const CLASSIFICATION_FILTERS: Array<'ALL' | ConflictClassification> = [
  'ALL',
  'Potential Conflict',
  'Context-dependent Difference',
  'Insufficient Evidence',
];

function classificationBadgeVariant(
  classification: ConflictClassification,
): 'warning' | 'teal' | 'neutral' {
  if (classification === 'Potential Conflict') return 'warning';
  if (classification === 'Context-dependent Difference') return 'teal';
  return 'neutral';
}

export function ComparisonsPage() {
  const { searchQuery } = useOutletContext<AppShellOutletContext>();
  const [filter, setFilter] = useState<'ALL' | ConflictClassification>('ALL');
  const query = searchQuery.trim().toLowerCase();

  const filteredComparisons = SAMPLE_CONTRADICTIONS.filter((item) => {
    const matchesClass =
      filter === 'ALL' || item.classification === filter;
    const matchesQuery =
      !query ||
      item.topic.toLowerCase().includes(query) ||
      item.claimA.statement.toLowerCase().includes(query) ||
      item.claimB.statement.toLowerCase().includes(query);
    return matchesClass && matchesQuery;
  });

  return (
    <div className="space-y-10">
      <div className="space-y-6">
        <PageHeader
          title="Comparisons & Contradiction Analysis"
          description="Compare competing scientific claims side by side, inspect experimental and dataset differences, and evaluate methodology matrices."
          badgeText="Contradiction & Methodology Review"
        />

        <DemoBanner description="Comparison analyses and methodology tables below use sample reference pairs to demonstrate Evidara's neutral evidence review layout. Live cross-paper contradiction scoring belongs to Phase 3+." />

        {/* Neutral Classification Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {CLASSIFICATION_FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={
                filter === item
                  ? 'rounded-md border border-[#347F76] bg-[#E8F2EF] px-3 py-1.5 text-xs font-semibold text-[#245B55]'
                  : 'rounded-md border border-[#E6EBE8] bg-white px-3 py-1.5 text-xs font-medium text-[#718096] hover:text-[#202C35]'
              }
            >
              {item === 'ALL' ? 'All Classifications' : item}
            </button>
          ))}
        </div>

        {/* Contradiction Analysis Cards */}
        {filteredComparisons.length === 0 ? (
          <EmptyState
            icon={GitCompare}
            title="No comparisons match the active filter"
            description="Select another classification filter or clear the search input."
            phaseLabel="Empty View"
          />
        ) : (
          <div className="space-y-6">
            {filteredComparisons.map((cmp) => (
              <article
                key={cmp.id}
                className="rounded-lg border border-[#E6EBE8] bg-white overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6EBE8] bg-[#F7F9F8] px-6 py-4">
                  <h2 className="text-base font-semibold text-[#202C35]">
                    {cmp.topic}
                  </h2>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={classificationBadgeVariant(cmp.classification)}
                    >
                      {cmp.classification}
                    </Badge>
                    <Badge variant="demo">UI Preview</Badge>
                  </div>
                </div>

                {/* Claim A vs Claim B */}
                <div className="grid divide-y divide-[#E6EBE8] md:grid-cols-2 md:divide-x md:divide-y-0">
                  <div className="p-6 space-y-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#347F76]">
                      Claim A
                    </span>
                    <p className="text-sm font-medium leading-relaxed text-[#202C35]">
                      {cmp.claimA.statement}
                    </p>
                    <p className="text-xs text-[#718096]">
                      Source: {cmp.claimA.paperTitle}
                    </p>
                    <p className="font-mono text-xs text-[#202C35]">
                      Reported: {cmp.claimA.reportedResult}
                    </p>
                  </div>

                  <div className="p-6 space-y-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#718096]">
                      Claim B
                    </span>
                    <p className="text-sm font-medium leading-relaxed text-[#202C35]">
                      {cmp.claimB.statement}
                    </p>
                    <p className="text-xs text-[#718096]">
                      Source: {cmp.claimB.paperTitle}
                    </p>
                    <p className="font-mono text-xs text-[#202C35]">
                      Reported: {cmp.claimB.reportedResult}
                    </p>
                  </div>
                </div>

                {/* Structured Methodology & Experimental Differences */}
                <div className="grid gap-4 border-t border-[#E6EBE8] bg-white px-6 py-5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                  <div>
                    <p className="font-semibold text-[#202C35]">
                      Dataset Differences
                    </p>
                    <p className="mt-1 leading-relaxed text-[#718096]">
                      {cmp.datasetDifferences}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#202C35]">
                      Methodology Differences
                    </p>
                    <p className="mt-1 leading-relaxed text-[#718096]">
                      {cmp.methodologyDifferences}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#202C35]">
                      Evaluation Metrics
                    </p>
                    <p className="mt-1 leading-relaxed text-[#718096]">
                      {cmp.evaluationMetrics}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#202C35]">
                      Experimental Conditions
                    </p>
                    <p className="mt-1 leading-relaxed text-[#718096]">
                      {cmp.experimentalConditions}
                    </p>
                  </div>
                </div>

                <div className="border-t border-[#E6EBE8] bg-[#E8F2EF]/40 px-6 py-3.5 text-xs leading-relaxed text-[#202C35]">
                  <span className="font-semibold">
                    AI Synthesis Preview (For Human Verification):{' '}
                  </span>
                  {cmp.explanationPreview}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Methodology Comparison Table */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-[#202C35]">
              Methodology Comparison Table
            </h2>
            <p className="text-xs text-[#718096]">
              Side-by-side protocol, baseline, sample size, and metric alignment
              across compared studies.
            </p>
          </div>
          <Badge variant="demo">Reference Table Preview</Badge>
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E6EBE8] bg-white">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E6EBE8] bg-[#F7F9F8] text-xs font-semibold uppercase tracking-wider text-[#718096]">
                <th className="px-4 py-3">Paper</th>
                <th className="px-4 py-3">Dataset</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Baseline</th>
                <th className="px-4 py-3">Evaluation Metric</th>
                <th className="px-4 py-3">Sample Size</th>
                <th className="px-4 py-3">Reported Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBE8]">
              {SAMPLE_METHODOLOGY_ROWS.map((row) => (
                <tr key={row.id} className="hover:bg-[#F7F9F8]/70">
                  <td className="px-4 py-3.5 font-medium text-[#202C35]">
                    {row.paper}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#718096]">
                    {row.dataset}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#202C35]">
                    {row.method}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#718096]">
                    {row.baseline}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#202C35]">
                    {row.evaluationMetric}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#202C35]">
                    {row.sampleSize}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-medium text-[#347F76]">
                    {row.reportedResult}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
