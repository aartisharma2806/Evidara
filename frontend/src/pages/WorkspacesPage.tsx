import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FolderKanban,
  MailPlus,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import * as workspaceService from '@/services/workspaceService';
import type {
  WorkspaceInvitation,
  WorkspaceMember,
  WorkspaceRole,
} from '@/types/workspace';

export function WorkspacesPage() {
  const {
    workspaces,
    activeWorkspace,
    selectWorkspace,
    refreshWorkspaces,
    workspacesLoading,
  } = useAuth();
  const [searchParams] = useSearchParams();

  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [invitations, setInvitations] = useState<WorkspaceInvitation[]>([]);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'ADMIN' | 'MEMBER'>('MEMBER');
  const [acceptToken, setAcceptToken] = useState(
    () => searchParams.get('inviteToken') ?? '',
  );

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const canManage =
    activeWorkspace?.role === 'OWNER' || activeWorkspace?.role === 'ADMIN';
  const isOwner = activeWorkspace?.role === 'OWNER';

  const loadWorkspaceDetails = useCallback(async () => {
    if (!activeWorkspace) {
      setMembers([]);
      setInvitations([]);
      return;
    }

    setEditName(activeWorkspace.name);
    setEditDescription(activeWorkspace.description ?? '');
    setDetailsLoading(true);
    try {
      const memberList = await workspaceService.listWorkspaceMembers(
        activeWorkspace.id,
      );
      setMembers(memberList);

      if (activeWorkspace.role === 'OWNER' || activeWorkspace.role === 'ADMIN') {
        const inviteList = await workspaceService.listWorkspaceInvitations(
          activeWorkspace.id,
        );
        setInvitations(inviteList);
      } else {
        setInvitations([]);
      }
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to load workspace details.',
      });
    } finally {
      setDetailsLoading(false);
    }
  }, [activeWorkspace]);

  useEffect(() => {
    void loadWorkspaceDetails();
  }, [loadWorkspaceDetails]);

  const handleUpdateWorkspace = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeWorkspace) return;
    setFeedback(null);
    try {
      await workspaceService.updateWorkspace(activeWorkspace.id, {
        name: editName.trim(),
        description: editDescription.trim(),
      });
      await refreshWorkspaces();
      setFeedback({
        type: 'success',
        message: 'Workspace settings updated.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Unable to update workspace.',
      });
    }
  };

  const handleDeleteWorkspace = async () => {
    if (!activeWorkspace) return;
    setFeedback(null);
    try {
      await workspaceService.deleteWorkspace(activeWorkspace.id);
      await refreshWorkspaces();
      setFeedback({
        type: 'success',
        message: 'Workspace deleted.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Unable to delete workspace.',
      });
    }
  };

  const handleRoleChange = async (memberId: string, role: WorkspaceRole) => {
    if (!activeWorkspace) return;
    setFeedback(null);
    try {
      await workspaceService.updateMemberRole(activeWorkspace.id, memberId, role);
      await loadWorkspaceDetails();
      setFeedback({
        type: 'success',
        message: 'Member role updated.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Unable to update role.',
      });
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!activeWorkspace) return;
    setFeedback(null);
    try {
      await workspaceService.removeWorkspaceMember(activeWorkspace.id, memberId);
      await Promise.all([refreshWorkspaces(), loadWorkspaceDetails()]);
      setFeedback({
        type: 'success',
        message: 'Member removed from workspace.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Unable to remove member.',
      });
    }
  };

  const handleCreateInvitation = async (event: FormEvent) => {
    event.preventDefault();
    if (!activeWorkspace) return;
    setFeedback(null);
    try {
      await workspaceService.createWorkspaceInvitation(activeWorkspace.id, {
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      setInviteEmail('');
      await loadWorkspaceDetails();
      setFeedback({
        type: 'success',
        message:
          'Invitation created. Email dispatch depends on external mail provider configuration.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to create invitation.',
      });
    }
  };

  const handleRevokeInvitation = async (invitationId: string) => {
    setFeedback(null);
    try {
      await workspaceService.revokeWorkspaceInvitation(invitationId);
      await loadWorkspaceDetails();
      setFeedback({
        type: 'success',
        message: 'Invitation revoked.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to revoke invitation.',
      });
    }
  };

  const handleAcceptInvitation = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    if (!acceptToken.trim()) {
      setFeedback({
        type: 'error',
        message: 'Please paste an invitation token.',
      });
      return;
    }
    try {
      const joined = await workspaceService.acceptWorkspaceInvitation(
        acceptToken.trim(),
      );
      setAcceptToken('');
      await refreshWorkspaces();
      selectWorkspace(joined.id);
      setFeedback({
        type: 'success',
        message: `Joined workspace "${joined.name}" as ${joined.role}.`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to accept invitation.',
      });
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Workspaces & Team Access"
        description="Switch active workspaces, enforce role-based permissions (Owner, Admin, Member), and manage workspace invitations."
        actions={
          <Button asChild size="sm">
            <Link to="/workspaces/create">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Workspace
            </Link>
          </Button>
        }
      />

      {feedback ? (
        <Alert variant={feedback.type === 'success' ? 'success' : 'error'}>
          {feedback.message}
        </Alert>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left column: Workspace list + Accept invitation */}
        <div className="space-y-6 lg:col-span-4">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#718096]">
              Your Workspaces ({workspaces.length})
            </h2>

            {workspacesLoading ? (
              <LoadingState label="Loading workspaces..." rows={2} />
            ) : workspaces.length === 0 ? (
              <EmptyState
                icon={FolderKanban}
                title="No workspaces yet"
                description="Create your first workspace or accept an invitation token below."
                phaseLabel="Empty"
              />
            ) : (
              <div className="space-y-2">
                {workspaces.map((ws) => {
                  const selected = ws.id === activeWorkspace?.id;
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => selectWorkspace(ws.id)}
                      className={
                        selected
                          ? 'w-full rounded-lg border border-[#347F76] bg-[#E8F2EF]/50 p-4 text-left'
                          : 'w-full rounded-lg border border-[#E6EBE8] bg-white p-4 text-left hover:border-[#D7E0DC]'
                      }
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#202C35]">
                          {ws.name}
                        </span>
                        <Badge variant={selected ? 'teal' : 'neutral'}>
                          {ws.role}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-[#718096]">
                        {ws.memberCount}{' '}
                        {ws.memberCount === 1 ? 'member' : 'members'} ·{' '}
                        <span className="font-mono">{ws.slug}</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-[#E6EBE8] bg-white p-5 space-y-3">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[#347F76]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#202C35]">
                Accept Invitation
              </h2>
            </div>
            <form onSubmit={handleAcceptInvitation} className="space-y-3">
              <Input
                value={acceptToken}
                onChange={(e) => setAcceptToken(e.target.value)}
                placeholder="Paste invitation token"
                aria-label="Invitation token"
              />
              <Button type="submit" variant="outline" size="sm" className="w-full">
                Join Workspace
              </Button>
            </form>
          </div>
        </div>

        {/* Right column: Active Workspace Details, Members & Invitations */}
        <div className="space-y-6 lg:col-span-8">
          {!activeWorkspace ? (
            <EmptyState
              icon={FolderKanban}
              title="Select a workspace"
              description="Choose a workspace from the left column or create a new one to inspect members and invitations."
              phaseLabel="No Selection"
            />
          ) : detailsLoading ? (
            <LoadingState label="Loading workspace members and permissions..." />
          ) : (
            <>
              {/* Workspace Settings (OWNER / ADMIN editable, MEMBER read-only) */}
              <div className="rounded-lg border border-[#E6EBE8] bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-[#202C35]">
                      Workspace Settings
                    </h2>
                    <p className="text-xs text-[#718096]">
                      Your role: <strong>{activeWorkspace.role}</strong>
                    </p>
                  </div>
                  {isOwner ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => void handleDeleteWorkspace()}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete Workspace
                    </Button>
                  ) : null}
                </div>

                <form onSubmit={handleUpdateWorkspace} className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label
                        htmlFor="edit-ws-name"
                        className="text-xs font-medium text-[#202C35]"
                      >
                        Name
                      </label>
                      <Input
                        id="edit-ws-name"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        disabled={!canManage}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="edit-ws-desc"
                        className="text-xs font-medium text-[#202C35]"
                      >
                        Description
                      </label>
                      <Input
                        id="edit-ws-desc"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        disabled={!canManage}
                      />
                    </div>
                  </div>
                  {canManage ? (
                    <Button type="submit" size="sm">
                      Save Settings
                    </Button>
                  ) : (
                    <p className="text-xs text-[#718096]">
                      Only Owners and Admins can modify workspace settings.
                    </p>
                  )}
                </form>
              </div>

              {/* Members Table */}
              <div className="rounded-lg border border-[#E6EBE8] bg-white p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#347F76]" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-[#202C35]">
                    Members ({members.length})
                  </h2>
                </div>

                <div className="divide-y divide-[#E6EBE8]">
                  {members.map((member) => {
                    const targetIsOwner = member.role === 'OWNER';
                    const canModifyMember =
                      canManage && !(targetIsOwner && !isOwner);
                    return (
                      <div
                        key={member.id}
                        className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#202C35]">
                            {member.fullName}
                          </p>
                          <p className="text-xs text-[#718096]">
                            {member.email}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {canModifyMember && !targetIsOwner ? (
                            <select
                              aria-label={`Role for ${member.email}`}
                              value={member.role}
                              onChange={(e) =>
                                void handleRoleChange(
                                  member.id,
                                  e.target.value as WorkspaceRole,
                                )
                              }
                              className="h-8 rounded-md border border-[#D7E0DC] bg-white px-2 text-xs text-[#202C35]"
                            >
                              <option value="ADMIN">ADMIN</option>
                              <option value="MEMBER">MEMBER</option>
                            </select>
                          ) : (
                            <Badge variant={targetIsOwner ? 'teal' : 'neutral'}>
                              {member.role}
                            </Badge>
                          )}

                          {canManage && !targetIsOwner ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => void handleRemoveMember(member.id)}
                            >
                              Remove
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Invitations (OWNER / ADMIN only) */}
              {canManage ? (
                <div className="rounded-lg border border-[#E6EBE8] bg-white p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <MailPlus className="h-4 w-4 text-[#347F76]" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-[#202C35]">
                      Workspace Invitations
                    </h2>
                  </div>

                  <form
                    onSubmit={handleCreateInvitation}
                    className="flex flex-col gap-2.5 sm:flex-row"
                  >
                    <Input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="collaborator@institution.org"
                      aria-label="Invitee email address"
                      required
                    />
                    <select
                      aria-label="Invited role"
                      value={inviteRole}
                      onChange={(e) =>
                        setInviteRole(e.target.value as 'ADMIN' | 'MEMBER')
                      }
                      className="h-9 rounded-md border border-[#D7E0DC] bg-white px-3 text-sm text-[#202C35]"
                    >
                      <option value="MEMBER">MEMBER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                    <Button type="submit" className="shrink-0">
                      Send Invite
                    </Button>
                  </form>

                  {invitations.length === 0 ? (
                    <p className="text-xs text-[#718096]">
                      No invitations sent for this workspace yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#E6EBE8] pt-2">
                      {invitations.map((inv) => (
                        <div
                          key={inv.id}
                          className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <p className="text-sm font-medium text-[#202C35]">
                              {inv.email}
                            </p>
                            <p className="text-xs text-[#718096]">
                              Role: {inv.role} · Invited by {inv.invitedByEmail}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={
                                inv.status === 'PENDING'
                                  ? 'teal'
                                  : inv.status === 'ACCEPTED'
                                    ? 'success'
                                    : 'neutral'
                              }
                            >
                              {inv.status}
                            </Badge>
                            {inv.status === 'PENDING' ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  void handleRevokeInvitation(inv.id)
                                }
                              >
                                Revoke
                              </Button>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
