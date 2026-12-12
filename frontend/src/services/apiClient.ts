import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import type { AuthResponse } from '@/types/auth';
import type { ApiEnvelope } from '@/types/system';

const DEFAULT_BACKEND_URL = 'http://localhost:8080';
const DEFAULT_NLP_URL = 'http://localhost:8001';

let inMemoryAccessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function registerUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export const backendClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || DEFAULT_BACKEND_URL,
  timeout: 8000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const nlpClient: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_NLP_BASE_URL || DEFAULT_NLP_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const SKIP_REFRESH_PATHS = [
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh',
  '/api/v1/auth/logout',
  '/api/v1/auth/forgot-password',
  '/api/v1/auth/reset-password',
  '/api/v1/auth/verify-email',
  '/api/v1/auth/resend-verification',
];

async function refreshAccessTokenViaCookie(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = backendClient
      .post<ApiEnvelope<AuthResponse>>('/api/v1/auth/refresh')
      .then((response) => {
        const nextToken = response.data?.data?.accessToken ?? null;
        inMemoryAccessToken = nextToken;
        return nextToken;
      })
      .catch(() => {
        inMemoryAccessToken = null;
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

backendClient.interceptors.request.use((config) => {
  if (inMemoryAccessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  return config;
});

backendClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const requestUrl = originalRequest?.url ?? '';
    const shouldSkipRefresh = SKIP_REFRESH_PATHS.some((path) =>
      requestUrl.includes(path),
    );

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !shouldSkipRefresh &&
      inMemoryAccessToken
    ) {
      originalRequest._retry = true;
      const newToken = await refreshAccessTokenViaCookie();
      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return backendClient(originalRequest);
      }
      unauthorizedHandler?.();
    }

    return Promise.reject(error);
  },
);

/**
 * Extracts a safe, readable error message from Axios failures without exposing sensitive internals.
 */
export function extractApiErrorMessage(error: unknown, serviceLabel: string): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiEnvelope<unknown> & { detail?: string }>;
    const envelopeError = axiosError.response?.data?.error;
    if (envelopeError?.details && envelopeError.details.length > 0) {
      return envelopeError.details.join('; ');
    }
    if (envelopeError?.message) {
      return envelopeError.message;
    }
    const fastApiDetail = axiosError.response?.data?.detail;
    if (typeof fastApiDetail === 'string' && fastApiDetail.trim().length > 0) {
      return fastApiDetail;
    }
    if (axiosError.code === 'ECONNABORTED') {
      return `${serviceLabel} request timed out. Confirm the local service is running.`;
    }
    if (!axiosError.response) {
      return `${serviceLabel} is unreachable. Start the service locally to verify live connectivity.`;
    }
    return `${serviceLabel} responded with HTTP ${axiosError.response.status}.`;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return `Unexpected error communicating with ${serviceLabel}.`;
}
