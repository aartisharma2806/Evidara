import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Database,
  FolderKanban,
  GitCompare,
  Plus,
  RefreshCw,
  Scale,
  Server,
  ShieldCheck,
} from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import type { AppShellOutletContext } from '@/layouts/AppShell';
import {
  SAMPLE_ACTIVITY_FEED,
  SAMPLE_CONTRADICTIONS,
  SAMPLE_EVIDENCE_CLAIMS,
  SAMPLE_PAPERS,
} from '@/lib/demoData';

export function DashboardPage() {
  const { user, workspaces, activeWorkspace, selectWorkspace, workspacesLoading } =
    useAuth();
  const { searchQuery, systemStatus } =
    useOutletContext<AppShellOutletContext>();
  const { backend, nlp, refresh } = systemStatus;

  const query = searchQuery.trim().toLowerCase();
  const filteredWorkspaces = workspaces.filter((ws) => {
    if (!query) return true;
    return (
      ws.name.toLowerCase().includes(query) ||
      (ws.description ?? '').toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-8">
      {/* Editorial Welcome Header — clean, full-width, not trapped inside a card */}
      <div className="flex flex-col gap-4 border-b border-[#E6EBE8] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#347F76]">
              Research Workspace Overview
            </span>
            {activeWorkspace ? (
              <Badge variant="teal">
                {activeWorkspace.name} · {activeWorkspace.role}
              </Badge>
            ) : null}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#202C35] sm:text-3xl">
            Welcome back, {user?.fullName ?? 'Researcher'}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#718096]">
            Manage multi-tenant research workspaces, inspect claim-to-passage
            evidence previews, and verify service connectivity across the Evidara
            platform.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="default"
            onClick={() => void refresh()}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh Health
          </Button>
          <Button asChild size="default">
            <Link to="/workspaces/create">
              <Plus className="h-4 w-4" aria-hidden="true" />
              New Research Project
            </Link>
          </Button>
        </div>
      </div>

      {/* Four Compact Overview Statistics in a crisp horizontal border-divided bar */}
      <section
        aria-label="Workspace overview statistics"
        className="grid divide-y divide-[#E6EBE8] rounded-lg border border-[#E6EBE8] bg-white sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0"
      >
        <div className="p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#718096]">
            <span>Active Workspaces</span>
            <FolderKanban className="h-4 w-4 text-[#347F76]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-[#202C35]">
            {workspaces.length}
          </p>
          <p className="text-xs text-[#718096]">
            Authenticated multi-tenant scopes
          </p>
        </div>

        <div className="p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#718096]">
            <span>Reference Corpus</span>
            <BookOpen className="h-4 w-4 text-[#347F76]" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-semibold tracking-tight text-[#202C35]">
              {SAMPLE_PAPERS.length}
            </p>
            <Badge variant="demo">Preview</Badge>
          </div>
          <p className="text-xs text-[#718096]">
            Sample scholarly papers for UI preview
          </p>
        </div>

        <div className="p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#718096]">
            <span>Claim &amp; Conflict Matrix</span>
            <GitCompare className="h-4 w-4 text-[#347F76]" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-semibold tracking-tight text-[#202C35]">
              {SAMPLE_EVIDENCE_CLAIMS.length} / {SAMPLE_CONTRADICTIONS.length}
            </p>
            <Badge variant="demo">Preview</Badge>
          </div>
          <p className="text-xs text-[#718096]">
            Sample claims &amp; divergence pairs
          </p>
        </div>

        <div className="p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-[#718096]">
            <span>Platform Health</span>
            <ShieldCheck className="h-4 w-4 text-[#347F76]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-semibold tracking-tight text-[#202C35]">
            {backend.state === 'connected' && nlp.state === 'connected'
              ? 'Healthy'
              : backend.state === 'loading' || nlp.state === 'loading'
                ? 'Checking'
                : 'Attention'}
          </p>
          <p className="text-xs text-[#718096]">
            Java API · PostgreSQL · Python NLP
          </p>
        </div>
      </section>

      {/* Balanced Two-Column Layout with generous spacing */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Research Workspaces + Quick Actions */}
        <section className="space-y-6 lg:col-span-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#202C35]">
                Your Research Workspaces
              </h2>
              <p className="text-xs text-[#718096]">
                Select a workspace to scope My Research, members, and team
                invitations.
              </p>
            </div>
            <Link
              to="/workspaces"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#347F76] hover:underline"
            >
              Manage all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {workspacesLoading ? (
            <LoadingState label="Loading your research workspaces..." rows={3} />
          ) : filteredWorkspaces.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title={
                workspaces.length === 0
                  ? 'Create your first research workspace'
                  : 'No matching workspaces'
              }
              description={
                workspaces.length === 0
                  ? 'Every paper collection, evidence review, and team invitation in Evidara is isolated inside a workspace.'
                  : 'Clear the search field in the navbar to see all of your workspaces.'
              }
              phaseLabel={workspaces.length === 0 ? 'Getting Started' : 'Filtered'}
              action={
                workspaces.length === 0 ? (
                  <Button asChild size="sm">
                    <Link to="/workspaces/create">
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Create Workspace
                    </Link>
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="divide-y divide-[#E6EBE8] rounded-lg border border-[#E6EBE8] bg-white">
              {filteredWorkspaces.slice(0, 5).map((ws) => {
                const isActive = ws.id === activeWorkspace?.id;
                return (
                  <div
                    key={ws.id}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#202C35]">
                          {ws.name}
                        </span>
                        <Badge variant={isActive ? 'teal' : 'neutral'}>
                          {ws.role}
                        </Badge>
                        {isActive ? <Badge variant="success">Active</Badge> : null}
                      </div>
                      <p className="truncate text-xs text-[#718096]">
                        {ws.description || `Slug: ${ws.slug}`} · {ws.memberCount}{' '}
                        {ws.memberCount === 1 ? 'member' : 'members'}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {!isActive ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => selectWorkspace(ws.id)}
                        >
                          Select
                        </Button>
                      ) : null}
                      <Button asChild variant="secondary" size="sm">
                        <Link
                          to="/research"
                          onClick={() => selectWorkspace(ws.id)}
                        >
                          Open Workspace
                        </Link>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Actions (lightweight editorial links, not heavy stacked cards) */}
          <div className="space-y-3 pt-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#718096]">
              Quick Actions
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Link
                to="/discover"
                className="group rounded-lg border border-[#E6EBE8] bg-white p-4 transition-colors hover:border-[#347F76]"
              >
                <div className="flex items-center justify-between">
                  <BookOpen className="h-4 w-4 text-[#347F76]" aria-hidden="true" />
                  <ArrowRight className="h-3.5 w-3.5 text-[#718096] transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#202C35]">
                  Discover Papers
                </p>
                <p className="mt-1 text-xs text-[#718096]">
                  Browse scholarly search preview
                </p>
              </Link>

              <Link
                to="/evidence"
                className="group rounded-lg border border-[#E6EBE8] bg-white p-4 transition-colors hover:border-[#347F76]"
              >
                <div className="flex items-center justify-between">
                  <Scale className="h-4 w-4 text-[#347F76]" aria-hidden="true" />
                  <ArrowRight className="h-3.5 w-3.5 text-[#718096] transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#202C35]">
                  Evidence Analysis
                </p>
                <p className="mt-1 text-xs text-[#718096]">
                  Inspect claim-to-passage traces
                </p>
              </Link>

              <Link
                to="/comparisons"
                className="group rounded-lg border border-[#E6EBE8] bg-white p-4 transition-colors hover:border-[#347F76]"
              >
                <div className="flex items-center justify-between">
                  <GitCompare className="h-4 w-4 text-[#347F76]" aria-hidden="true" />
                  <ArrowRight className="h-3.5 w-3.5 text-[#718096] transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-[#202C35]">
                  Compare Findings
                </p>
                <p className="mt-1 text-xs text-[#718096]">
                  Review conflict &amp; method tables
                </p>
              </Link>
            </div>
          </div>
        </section>

        {/* Right: Recent Activity & Live Service Health */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-[#202C35]">
              Service Connectivity
            </h2>

            {backend.state === 'loading' ? (
              <LoadingState label="Checking Java backend..." rows={2} />
            ) : backend.state === 'error' ? (
              <ErrorState
                title="Java Backend Offline"
                message={
                  backend.errorMessage ?? 'Unable to reach /api/v1/health.'
                }
                onRetry={() => void refresh()}
              />
            ) : (
              <div className="rounded-lg border border-[#E6EBE8] bg-white p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#202C35]">
                    <Server className="h-3.5 w-3.5 text-[#347F76]" aria-hidden="true" />
                    {backend.health?.applicationName}
                  </span>
                  <Badge variant="success">{backend.health?.status}</Badge>
                </div>
                <p className="flex items-center gap-1.5 text-xs text-[#718096]">
                  <Database className="h-3.5 w-3.5 text-[#347F76]" aria-hidden="true" />
                  PostgreSQL: {backend.health?.database.status}
                  {backend.health?.database.responseTimeMs !== undefined
                    ? ` (${backend.health.database.responseTimeMs} ms)`
                    : ''}
                </p>
              </div>
            )}

            {nlp.state === 'loading' ? (
              <LoadingState label="Checking Python NLP service..." rows={2} />
            ) : nlp.state === 'error' ? (
              <ErrorState
                title="Python NLP Offline"
                message={nlp.errorMessage ?? 'Unable to reach /health.'}
                onRetry={() => void refresh()}
              />
            ) : (
              <div className="rounded-lg border border-[#E6EBE8] bg-white p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#202C35]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#347F76]" aria-hidden="true" />
                    {nlp.info?.name ?? 'Evidara NLP Service'}
                  </span>
                  <Badge variant="success">
                    {nlp.health?.status.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-xs text-[#718096]">
                  Version {nlp.health?.version} · {nlp.info?.phase}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-1">
            <h2 className="text-lg font-semibold text-[#202C35]">
              Recent Activity
            </h2>
            <ul className="divide-y divide-[#E6EBE8] border-y border-[#E6EBE8]">
              {SAMPLE_ACTIVITY_FEED.map((item) => (
                <li key={item.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#202C35]">
                      {item.title}
                    </p>
                    <span className="font-mono text-[11px] text-[#718096]">
                      {item.time}
                    </span>
                  </div>
                  <p className="text-xs text-[#718096]">{item.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
