export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'LOCKED';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  accountStatus: AccountStatus;
  emailVerified: boolean;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  user: UserProfile;
}

export interface MessageResponse {
  message: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
