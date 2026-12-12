import { Link, useOutletContext } from 'react-router-dom';
import { RefreshCw, Shield, User } from 'lucide-react';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { AppShellOutletContext } from '@/layouts/AppShell';

export function SettingsPage() {
  const { systemStatus } = useOutletContext<AppShellOutletContext>();
  const { backend, nlp, refresh } = systemStatus;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Service Diagnostics"
        description="Inspect backend, PostgreSQL, and Python NLP connectivity or jump to account profile and security preferences."
        badgeText="System Diagnostics"
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link to="/settings/profile">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                Profile
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/settings/security">
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                Security
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refresh()}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Refresh
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-[#E6EBE8] bg-white p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#202C35]">
              Java Business Backend
            </h2>
            <p className="text-xs text-[#718096]">
              Spring Boot 4.2.0 · Authentication, Workspaces &amp; PostgreSQL
            </p>
          </div>
          {backend.state === 'loading' ? (
            <LoadingState label="Querying /api/v1/health and /api/v1/info..." />
          ) : backend.state === 'error' ? (
            <ErrorState
              title="Java Backend Unavailable"
              message={backend.errorMessage ?? 'Connection failed.'}
              onRetry={() => void refresh()}
            />
          ) : (
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4 border-b border-[#E6EBE8] pb-2">
                <dt className="text-[#718096]">Application</dt>
                <dd className="font-medium text-[#202C35]">
                  {backend.info?.name} ({backend.info?.version})
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#E6EBE8] pb-2">
                <dt className="text-[#718096]">Status</dt>
                <dd>
                  <Badge variant="success">{backend.health?.status}</Badge>
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#E6EBE8] pb-2">
                <dt className="text-[#718096]">PostgreSQL</dt>
                <dd className="font-medium text-[#202C35]">
                  {backend.health?.database.status} ·{' '}
                  {backend.health?.database.product ?? 'PostgreSQL'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#718096]">Environment</dt>
                <dd className="font-mono text-xs text-[#202C35]">
                  {backend.info?.environment}
                </dd>
              </div>
            </dl>
          )}
        </div>

        <div className="rounded-lg border border-[#E6EBE8] bg-white p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#202C35]">
              Python FastAPI NLP Service
            </h2>
            <p className="text-xs text-[#718096]">
              Specialized document processing &amp; scientific NLP runtime
            </p>
          </div>
          {nlp.state === 'loading' ? (
            <LoadingState label="Querying /health and /api/v1/info..." />
          ) : nlp.state === 'error' ? (
            <ErrorState
              title="Python NLP Service Unavailable"
              message={nlp.errorMessage ?? 'Connection failed.'}
              onRetry={() => void refresh()}
            />
          ) : (
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4 border-b border-[#E6EBE8] pb-2">
                <dt className="text-[#718096]">Service</dt>
                <dd className="font-medium text-[#202C35]">
                  {nlp.info?.name} ({nlp.info?.version})
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#E6EBE8] pb-2">
                <dt className="text-[#718096]">Status</dt>
                <dd>
                  <Badge variant="success">
                    {nlp.health?.status.toUpperCase()}
                  </Badge>
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#E6EBE8] pb-2">
                <dt className="text-[#718096]">Phase</dt>
                <dd className="text-[#202C35]">{nlp.info?.phase}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#718096]">Environment</dt>
                <dd className="font-mono text-xs text-[#202C35]">
                  {nlp.info?.environment}
                </dd>
              </div>
            </dl>
          )}
        </div>
      </div>
    </div>
  );
}
