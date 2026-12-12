export type WorkspaceRole = 'OWNER' | 'ADMIN' | 'MEMBER';
export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED';

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  role: WorkspaceRole;
  memberCount: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  fullName: string;
  email: string;
  role: WorkspaceRole;
  joinedAt: string;
}

export interface WorkspaceInvitation {
  id: string;
  workspaceId: string;
  workspaceName: string;
  email: string;
  role: WorkspaceRole;
  status: InvitationStatus;
  invitedByEmail: string;
  expiresAt: string;
  createdAt: string;
}

export interface CreateWorkspacePayload {
  name: string;
  description?: string;
  slug?: string;
}

export interface UpdateWorkspacePayload {
  name: string;
  description?: string;
}

export interface CreateInvitationPayload {
  email: string;
  role: 'ADMIN' | 'MEMBER';
}
