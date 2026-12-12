import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';

export function CreateWorkspacePage() {
  const { createWorkspace } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (name.trim().length < 2) {
      setErrorMessage('Workspace name must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await createWorkspace({
        name: name.trim(),
        slug: slug.trim() || undefined,
        description: description.trim() || undefined,
      });
      navigate('/workspaces', { replace: true });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to create workspace.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Create Research Workspace"
        description="Workspaces provide strict multi-tenant boundaries for papers, claims, members, and team invitations. You will automatically become the Owner."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/workspaces">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Workspaces
            </Link>
          </Button>
        }
      />

      <div className="rounded-lg border border-[#E6EBE8] bg-white p-6 space-y-5">
        {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor="ws-name"
              className="block text-xs font-medium text-[#202C35]"
            >
              Workspace Name
            </label>
            <Input
              id="ws-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Clinical Glycemic Meta-Review"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ws-slug"
              className="block text-xs font-medium text-[#202C35]"
            >
              URL Slug (optional)
            </label>
            <Input
              id="ws-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="clinical-glycemic-review"
            />
            <p className="text-[11px] text-[#718096]">
              Leave blank to generate automatically from the workspace name.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ws-description"
              className="block text-xs font-medium text-[#202C35]"
            >
              Description (optional)
            </label>
            <textarea
              id="ws-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Scope of papers, clinical endpoints, or review focus..."
              className="w-full rounded-md border border-[#D7E0DC] bg-white px-3 py-2 text-sm text-[#202C35] placeholder:text-[#718096] focus-visible:border-[#347F76] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#347F76]/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button asChild variant="outline">
              <Link to="/workspaces">Cancel</Link>
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Workspace'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
