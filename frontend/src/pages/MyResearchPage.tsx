import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  FolderKanban,
  GitCompare,
  Lightbulb,
  Plus,
  Scale,
  Settings,
} from 'lucide-react';
import { DemoBanner } from '@/components/common/DemoBanner';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import {
  SAMPLE_CONTRADICTIONS,
  SAMPLE_EVIDENCE_CLAIMS,
  SAMPLE_PAPERS,
  SAMPLE_RESEARCH_GAPS,
} from '@/lib/demoData';
import { cn } from '@/lib/utils';

type WorkspaceTab =
  | 'overview'
  | 'papers'
  | 'evidence'
  | 'comparisons'
  | 'gaps';

const TABS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'papers', label: 'Papers' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'comparisons', label: 'Comparisons' },
  { id: 'gaps', label: 'Research Gaps' },
];

export function MyResearchPage() {
  const { activeWorkspace, workspaces } = useAuth();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');

  if (!activeWorkspace) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="My Research Workspace"
          description="Create or join a multi-tenant research workspace to organize papers, evidence claims, and comparisons."
        />
        <EmptyState
          icon={FolderKanban}
          title="No Active Workspace Selected"
          description={
            workspaces.length === 0
              ? 'You do not belong to any workspaces yet. Create one to get started.'
              : 'Select a workspace from the top navigation bar or workspace manager.'
          }
          phaseLabel="Workspace Required"
          action={
            <Button asChild size="sm">
              <Link to="/workspaces/create">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Create Workspace
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={activeWorkspace.name}
        description={
          activeWorkspace.description ||
          'Isolated multi-tenant workspace for scientific corpus review and evidence verification.'
        }
        badgeText={`${activeWorkspace.role} · ${activeWorkspace.memberCount} ${
          activeWorkspace.memberCount === 1 ? 'member' : 'members'
        }`}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link to="/workspaces">
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                Members &amp; Invitations
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/discover">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Discover Papers
              </Link>
            </Button>
          </>
        }
      />

      {/* Horizontal Workspace Tabs */}
      <div
        role="tablist"
        aria-label="Research workspace sections"
        className="flex items-center gap-1 overflow-x-auto border-b border-[#E6EBE8]"
      >
        {TABS.map((tab) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative whitespace-nowrap px-4 py-3 text-sm font-medium transition-colors',
                selected
                  ? 'text-[#202C35]'
                  : 'text-[#718096] hover:text-[#202C35]',
              )}
            >
              {tab.label}
              {selected ? (
                <span
                  className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#347F76]"
                  aria-hidden="true"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' ? (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-lg border border-[#E6EBE8] bg-white p-5 space-y-2">
              <p className="text-xs font-medium text-[#718096]">
                Workspace Isolation
              </p>
              <p className="font-mono text-sm font-semibold text-[#202C35]">
                {activeWorkspace.slug}
              </p>
              <p className="text-xs text-[#718096]">
                Membership verified server-side per workspace ID.
              </p>
            </div>
            <div className="rounded-lg border border-[#E6EBE8] bg-white p-5 space-y-2">
              <p className="text-xs font-medium text-[#718096]">
                Preview Papers &amp; Claims
              </p>
              <p className="text-xl font-semibold text-[#202C35]">
                {SAMPLE_PAPERS.length} papers · {SAMPLE_EVIDENCE_CLAIMS.length}{' '}
                claims
              </p>
              <p className="text-xs text-[#718096]">
                Sample dataset until Phase 3 ingestion activates.
              </p>
            </div>
            <div className="rounded-lg border border-[#E6EBE8] bg-white p-5 space-y-2">
              <p className="text-xs font-medium text-[#718096]">
                Your Access Level
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="teal">{activeWorkspace.role}</Badge>
              </div>
              <p className="text-xs text-[#718096]">
                {activeWorkspace.role === 'OWNER'
                  ? 'Full workspace control, member roles, invitations, and deletion.'
                  : activeWorkspace.role === 'ADMIN'
                    ? 'Can manage settings, invitations, and members (Owner protected).'
                    : 'Read access to workspace resources without admin settings.'}
              </p>
            </div>
          </div>

          <DemoBanner description="The Papers, Evidence, Comparisons, and Research Gaps tabs below present the Phase 2 scholarly interface preview using reference records while keeping automated PDF/NLP pipelines deferred to Phase 3+." />
        </div>
      ) : null}

      {activeTab === 'papers' ? (
        <div className="space-y-4">
          <DemoBanner description="Showing scholarly reference entries prepared for workspace ingestion." />
          <div className="divide-y divide-[#E6EBE8] rounded-lg border border-[#E6EBE8] bg-white">
            {SAMPLE_PAPERS.map((paper) => (
              <div
                key={paper.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#347F76]" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-[#202C35]">
                      {paper.title}
                    </h3>
                  </div>
                  <p className="text-xs text-[#718096]">
                    {paper.authors} · {paper.venue} ({paper.year}) ·{' '}
                    {paper.sampleSize}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Badge variant="neutral">{paper.studyDesign}</Badge>
                  <Badge variant="demo">Preview</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === 'evidence' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">
              Structured empirical claims linked to verbatim source passages.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link to="/evidence">
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                Open Full Evidence Analysis
              </Link>
            </Button>
          </div>
          <div className="space-y-4">
            {SAMPLE_EVIDENCE_CLAIMS.map((claim) => (
              <div
                key={claim.id}
                className="rounded-lg border border-[#E6EBE8] bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#347F76]">
                    {claim.paperTitle}
                  </span>
                  <Badge variant="demo">
                    {claim.citationSection} · p. {claim.citationPage}
                  </Badge>
                </div>
                <p className="text-sm font-medium text-[#202C35]">
                  {claim.claimStatement}
                </p>
                <blockquote className="border-l-2 border-[#347F76] bg-[#F7F9F8] px-3.5 py-2 text-xs leading-relaxed text-[#718096]">
                  {claim.verbatimPassage}
                </blockquote>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === 'comparisons' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#718096]">
              Side-by-side claim divergence and methodology inspection.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link to="/comparisons">
                <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                Open Comparisons Matrix
              </Link>
            </Button>
          </div>
          <div className="space-y-4">
            {SAMPLE_CONTRADICTIONS.map((cmp) => (
              <div
                key={cmp.id}
                className="rounded-lg border border-[#E6EBE8] bg-white p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#202C35]">
                    {cmp.topic}
                  </h3>
                  <Badge variant="teal">{cmp.classification}</Badge>
                </div>
                <p className="text-xs leading-relaxed text-[#718096]">
                  {cmp.explanationPreview}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {activeTab === 'gaps' ? (
        <div className="space-y-5">
          <div className="flex items-start gap-3 rounded-lg border border-[#D3E7E1] bg-[#E8F2EF]/60 px-4 py-3.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#347F76]"
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-[#202C35]">
                Hypotheses for Human Review
              </p>
              <p className="text-xs leading-relaxed text-[#718096]">
                Research gaps listed below are candidate analytical hypotheses
                for investigator evaluation—not automated scientific conclusions.
                In Phase 2 these entries illustrate the workspace gap format
                using reference studies.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {SAMPLE_RESEARCH_GAPS.map((gap) => (
              <article
                key={gap.id}
                className="rounded-lg border border-[#E6EBE8] bg-white p-6 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Lightbulb
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#347F76]"
                      aria-hidden="true"
                    />
                    <h3 className="text-base font-semibold text-[#202C35]">
                      {gap.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="teal">
                      Evidence Strength: {gap.evidenceStrength}
                    </Badge>
                    <Badge variant="demo">Hypothesis · Review</Badge>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[#202C35]">
                  {gap.hypothesis}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#718096]">
                  <span className="font-medium text-[#202C35]">
                    Supporting Studies:
                  </span>
                  {gap.supportingPapers.map((title) => (
                    <Badge key={title} variant="neutral">
                      {title}
                    </Badge>
                  ))}
                </div>

                <p className="rounded-md bg-[#F7F9F8] px-3.5 py-2 text-xs text-[#718096]">
                  {gap.reviewPrompt}
                </p>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
