import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { BookOpen, Check, Plus, Search } from 'lucide-react';
import { DemoBanner } from '@/components/common/DemoBanner';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import type { AppShellOutletContext } from '@/layouts/AppShell';
import { SAMPLE_PAPERS } from '@/lib/demoData';

export function DiscoverPapersPage() {
  const { searchQuery: globalSearchQuery } =
    useOutletContext<AppShellOutletContext>();
  const { activeWorkspace } = useAuth();

  const [localQuery, setLocalQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState<string>('ALL');
  const [selectedDesign, setSelectedDesign] = useState<string>('ALL');
  const [addedIds, setAddedIds] = useState<string[]>([]);

  const effectiveQuery = (localQuery || globalSearchQuery).trim().toLowerCase();

  const studyDesigns = useMemo(
    () => Array.from(new Set(SAMPLE_PAPERS.map((p) => p.studyDesign))),
    [],
  );

  const filteredPapers = useMemo(() => {
    return SAMPLE_PAPERS.filter((paper) => {
      const matchesSource =
        selectedSource === 'ALL' || paper.source === selectedSource;
      const matchesDesign =
        selectedDesign === 'ALL' || paper.studyDesign === selectedDesign;
      const matchesQuery =
        !effectiveQuery ||
        paper.title.toLowerCase().includes(effectiveQuery) ||
        paper.authors.toLowerCase().includes(effectiveQuery) ||
        paper.abstractPreview.toLowerCase().includes(effectiveQuery) ||
        paper.dataset.toLowerCase().includes(effectiveQuery);
      return matchesSource && matchesDesign && matchesQuery;
    });
  }, [effectiveQuery, selectedSource, selectedDesign]);

  const toggleAdded = (paperId: string) => {
    setAddedIds((prev) =>
      prev.includes(paperId)
        ? prev.filter((id) => id !== paperId)
        : [...prev, paperId],
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Discover Papers"
        description="Search scholarly publications by methodology, cohort, and venue, and assign studies to your active research workspace."
        badgeText={
          activeWorkspace
            ? `Target: ${activeWorkspace.name}`
            : 'Scholarly Search Preview'
        }
      />

      <DemoBanner description="Paper discovery results below are curated scholarly preview entries. Live external search APIs and PDF ingestion are deferred to Phase 3+." />

      {/* Prominent Scholarly Search Bar & Filters */}
      <div className="rounded-lg border border-[#E6EBE8] bg-white p-4 space-y-3">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718096]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Search titles, authors, datasets, or study methods..."
              aria-label="Scholarly paper search"
              className="h-10 pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <select
              aria-label="Filter by source"
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="h-10 rounded-md border border-[#D7E0DC] bg-white px-3 text-sm text-[#202C35] focus-visible:border-[#347F76] focus-visible:outline-none"
            >
              <option value="ALL">All Sources</option>
              <option value="PubMed">PubMed</option>
              <option value="Crossref">Crossref</option>
              <option value="arXiv">arXiv</option>
              <option value="Nature Index">Nature Index</option>
            </select>

            <select
              aria-label="Filter by study design"
              value={selectedDesign}
              onChange={(e) => setSelectedDesign(e.target.value)}
              className="h-10 rounded-md border border-[#D7E0DC] bg-white px-3 text-sm text-[#202C35] focus-visible:border-[#347F76] focus-visible:outline-none"
            >
              <option value="ALL">All Study Designs</option>
              {studyDesigns.map((design) => (
                <option key={design} value={design}>
                  {design}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-[#718096]">
          <span>
            Showing <strong className="text-[#202C35]">{filteredPapers.length}</strong>{' '}
            reference studies
          </span>
          {addedIds.length > 0 ? (
            <span className="font-medium text-[#347F76]">
              {addedIds.length} queued for workspace preview
            </span>
          ) : null}
        </div>
      </div>

      {/* Editorial Results List (no oversized cards) */}
      {filteredPapers.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No matching scholarly papers"
          description="Adjust your search query or clear the source and study-design filters."
          phaseLabel="Empty Results"
        />
      ) : (
        <div className="divide-y divide-[#E6EBE8] rounded-lg border border-[#E6EBE8] bg-white">
          {filteredPapers.map((paper) => {
            const added = addedIds.includes(paper.id);
            return (
              <article
                key={paper.id}
                className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-start lg:justify-between"
              >
                <div className="min-w-0 max-w-4xl space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="teal">{paper.source}</Badge>
                    <Badge variant="neutral">{paper.studyDesign}</Badge>
                    <span className="font-mono text-xs text-[#718096]">
                      {paper.year}
                    </span>
                    <span className="text-xs text-[#718096]">
                      · {paper.venue}
                    </span>
                  </div>

                  <h2 className="text-base font-semibold leading-snug text-[#202C35]">
                    {paper.title}
                  </h2>

                  <p className="text-xs font-medium text-[#718096]">
                    {paper.authors} · Dataset: {paper.dataset} ({paper.sampleSize})
                  </p>

                  <p className="text-sm leading-relaxed text-[#718096]">
                    {paper.abstractPreview}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2 pt-1">
                  <Button
                    type="button"
                    variant={added ? 'secondary' : 'outline'}
                    size="sm"
                    onClick={() => toggleAdded(paper.id)}
                  >
                    {added ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Added to Preview
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add to Research
                      </>
                    )}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
