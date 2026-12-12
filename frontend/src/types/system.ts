export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: string[];
  path?: string;
  timestamp: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  error: ApiErrorPayload | null;
  timestamp: string;
}

export interface DatabaseHealth {
  status: 'UP' | 'DOWN' | 'UNKNOWN';
  database: string;
  product?: string;
  responseTimeMs?: number;
  error?: string;
}

export interface BackendHealthData {
  applicationName: string;
  status: 'UP' | 'DOWN' | 'DEGRADED';
  timestamp: string;
  apiVersion: string;
  database: DatabaseHealth;
}

export interface BackendInfoData {
  name: string;
  version: string;
  description: string;
  environment: string;
  apiVersion: string;
  capabilities: string[];
}

export interface NlpHealthData {
  service: string;
  status: string;
  timestamp: string;
  environment: string;
  version: string;
}

export interface NlpInfoData {
  name: string;
  version: string;
  description: string;
  environment: string;
  phase: string;
  prepared_capabilities: string[];
}

export type ConnectionState = 'loading' | 'connected' | 'error';

export interface ServiceDiagnostic<THealth, TInfo> {
  state: ConnectionState;
  health: THealth | null;
  info: TInfo | null;
  errorMessage: string | null;
  checkedAt: string | null;
}
