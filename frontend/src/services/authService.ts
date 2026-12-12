import { backendClient, extractApiErrorMessage } from '@/services/apiClient';
import type {
  AuthResponse,
  ChangePasswordPayload,
  LoginPayload,
  MessageResponse,
  RegisterPayload,
  ResetPasswordPayload,
  UserProfile,
} from '@/types/auth';
import type { ApiEnvelope } from '@/types/system';

function unwrapData<T>(envelope: ApiEnvelope<T>, fallbackMessage: string): T {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.error?.message || fallbackMessage);
  }
  return envelope.data;
}

export async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  try {
    const res = await backendClient.post<ApiEnvelope<AuthResponse>>(
      '/api/v1/auth/register',
      payload,
    );
    return unwrapData(res.data, 'Registration failed');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Authentication Service'));
  }
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  try {
    const res = await backendClient.post<ApiEnvelope<AuthResponse>>(
      '/api/v1/auth/login',
      payload,
    );
    return unwrapData(res.data, 'Login failed');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Authentication Service'));
  }
}

export async function refreshSession(): Promise<AuthResponse> {
  try {
    const res = await backendClient.post<ApiEnvelope<AuthResponse>>(
      '/api/v1/auth/refresh',
    );
    return unwrapData(res.data, 'Session refresh failed');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Authentication Service'));
  }
}

export async function logoutUser(): Promise<void> {
  try {
    await backendClient.post<ApiEnvelope<MessageResponse>>('/api/v1/auth/logout');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Authentication Service'));
  }
}

export async function fetchCurrentUser(): Promise<UserProfile> {
  try {
    const res = await backendClient.get<ApiEnvelope<UserProfile>>('/api/v1/auth/me');
    return unwrapData(res.data, 'Unable to load user profile');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'User Profile'));
  }
}

export async function updateCurrentUserProfile(fullName: string): Promise<UserProfile> {
  try {
    const res = await backendClient.patch<ApiEnvelope<UserProfile>>(
      '/api/v1/users/me',
      { fullName },
    );
    return unwrapData(res.data, 'Unable to update profile');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'User Profile'));
  }
}

export async function changeUserPassword(
  payload: ChangePasswordPayload,
): Promise<MessageResponse> {
  try {
    const res = await backendClient.post<ApiEnvelope<MessageResponse>>(
      '/api/v1/auth/change-password',
      payload,
    );
    return unwrapData(res.data, 'Unable to change password');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Security Settings'));
  }
}

export async function requestPasswordReset(email: string): Promise<MessageResponse> {
  try {
    const res = await backendClient.post<ApiEnvelope<MessageResponse>>(
      '/api/v1/auth/forgot-password',
      { email },
    );
    return unwrapData(res.data, 'Unable to submit password reset request');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Password Reset'));
  }
}

export async function confirmPasswordReset(
  payload: ResetPasswordPayload,
): Promise<MessageResponse> {
  try {
    const res = await backendClient.post<ApiEnvelope<MessageResponse>>(
      '/api/v1/auth/reset-password',
      payload,
    );
    return unwrapData(res.data, 'Unable to reset password');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Password Reset'));
  }
}

export async function verifyEmailToken(token: string): Promise<MessageResponse> {
  try {
    const res = await backendClient.post<ApiEnvelope<MessageResponse>>(
      '/api/v1/auth/verify-email',
      { token },
    );
    return unwrapData(res.data, 'Unable to verify email');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Email Verification'));
  }
}

export async function resendVerificationEmail(
  email: string,
): Promise<MessageResponse> {
  try {
    const res = await backendClient.post<ApiEnvelope<MessageResponse>>(
      '/api/v1/auth/resend-verification',
      { email },
    );
    return unwrapData(res.data, 'Unable to resend verification email');
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Email Verification'));
  }
}
