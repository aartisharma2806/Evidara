import { backendClient, extractApiErrorMessage } from '@/services/apiClient';
import type { MessageResponse } from '@/types/auth';
import type { ApiEnvelope } from '@/types/system';
import type {
  CreateInvitationPayload,
  CreateWorkspacePayload,
  UpdateWorkspacePayload,
  Workspace,
  WorkspaceInvitation,
  WorkspaceMember,
  WorkspaceRole,
} from '@/types/workspace';

function unwrapData<T>(envelope: ApiEnvelope<T>, fallbackMessage: string): T {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.error?.message || fallbackMessage);
  }
  return envelope.data;
}

export async function listWorkspaces(): Promise<Workspace[]> {
  try {
    const res = await backendClient.get<ApiEnvelope<Workspace[]>>('/api/v1/workspaces');
    return unwrapData(res.data, 'Unable to load workspaces');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Workspaces'));
  }
}

export async function createWorkspace(
  payload: CreateWorkspacePayload,
): Promise<Workspace> {
  try {
    const res = await backendClient.post<ApiEnvelope<Workspace>>(
      '/api/v1/workspaces',
      payload,
    );
    return unwrapData(res.data, 'Unable to create workspace');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Workspaces'));
  }
}

export async function updateWorkspace(
  workspaceId: string,
  payload: UpdateWorkspacePayload,
): Promise<Workspace> {
  try {
    const res = await backendClient.patch<ApiEnvelope<Workspace>>(
      `/api/v1/workspaces/${workspaceId}`,
      payload,
    );
    return unwrapData(res.data, 'Unable to update workspace');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Workspaces'));
  }
}

export async function deleteWorkspace(workspaceId: string): Promise<MessageResponse> {
  try {
    const res = await backendClient.delete<ApiEnvelope<MessageResponse>>(
      `/api/v1/workspaces/${workspaceId}`,
    );
    return unwrapData(res.data, 'Unable to delete workspace');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Workspaces'));
  }
}

export async function listWorkspaceMembers(
  workspaceId: string,
): Promise<WorkspaceMember[]> {
  try {
    const res = await backendClient.get<ApiEnvelope<WorkspaceMember[]>>(
      `/api/v1/workspaces/${workspaceId}/members`,
    );
    return unwrapData(res.data, 'Unable to load workspace members');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Workspace Members'));
  }
}

export async function updateMemberRole(
  workspaceId: string,
  memberId: string,
  role: WorkspaceRole,
): Promise<WorkspaceMember> {
  try {
    const res = await backendClient.patch<ApiEnvelope<WorkspaceMember>>(
      `/api/v1/workspaces/${workspaceId}/members/${memberId}`,
      { role },
    );
    return unwrapData(res.data, 'Unable to update member role');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Workspace Members'));
  }
}

export async function removeWorkspaceMember(
  workspaceId: string,
  memberId: string,
): Promise<MessageResponse> {
  try {
    const res = await backendClient.delete<ApiEnvelope<MessageResponse>>(
      `/api/v1/workspaces/${workspaceId}/members/${memberId}`,
    );
    return unwrapData(res.data, 'Unable to remove member');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Workspace Members'));
  }
}

export async function createWorkspaceInvitation(
  workspaceId: string,
  payload: CreateInvitationPayload,
): Promise<WorkspaceInvitation> {
  try {
    const res = await backendClient.post<ApiEnvelope<WorkspaceInvitation>>(
      `/api/v1/workspaces/${workspaceId}/invitations`,
      payload,
    );
    return unwrapData(res.data, 'Unable to send invitation');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Invitations'));
  }
}

export async function listWorkspaceInvitations(
  workspaceId: string,
): Promise<WorkspaceInvitation[]> {
  try {
    const res = await backendClient.get<ApiEnvelope<WorkspaceInvitation[]>>(
      `/api/v1/workspaces/${workspaceId}/invitations`,
    );
    return unwrapData(res.data, 'Unable to load invitations');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Invitations'));
  }
}

export async function acceptWorkspaceInvitation(token: string): Promise<Workspace> {
  try {
    const res = await backendClient.post<ApiEnvelope<Workspace>>(
      '/api/v1/invitations/accept',
      { token },
    );
    return unwrapData(res.data, 'Unable to accept invitation');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Invitations'));
  }
}

export async function revokeWorkspaceInvitation(
  invitationId: string,
): Promise<WorkspaceInvitation> {
  try {
    const res = await backendClient.post<ApiEnvelope<WorkspaceInvitation>>(
      `/api/v1/invitations/${invitationId}/revoke`,
    );
    return unwrapData(res.data, 'Unable to revoke invitation');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Invitations'));
  }
}
