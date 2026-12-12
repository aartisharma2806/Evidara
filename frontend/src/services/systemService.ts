import {
  backendClient,
  extractApiErrorMessage,
  nlpClient,
} from '@/services/apiClient';
import type {
  ApiEnvelope,
  BackendHealthData,
  BackendInfoData,
  NlpHealthData,
  NlpInfoData,
} from '@/types/system';

export interface BackendStatusBundle {
  health: BackendHealthData;
  info: BackendInfoData;
}

export interface NlpStatusBundle {
  health: NlpHealthData;
  info: NlpInfoData;
}

export async function fetchBackendStatus(): Promise<BackendStatusBundle> {
  try {
    const [healthRes, infoRes] = await Promise.all([
      backendClient.get<ApiEnvelope<BackendHealthData>>('/api/v1/health'),
      backendClient.get<ApiEnvelope<BackendInfoData>>('/api/v1/info'),
    ]);

    if (!healthRes.data.success || !healthRes.data.data) {
      throw new Error(
        healthRes.data.error?.message || 'Backend health payload missing data.',
      );
    }

    if (!infoRes.data.success || !infoRes.data.data) {
      throw new Error(
        infoRes.data.error?.message || 'Backend info payload missing data.',
      );
    }

    return {
      health: healthRes.data.data,
      info: infoRes.data.data,
    };
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Java Backend'));
  }
}

export async function fetchNlpStatus(): Promise<NlpStatusBundle> {
  try {
    const [healthRes, infoRes] = await Promise.all([
      nlpClient.get<NlpHealthData>('/health'),
      nlpClient.get<NlpInfoData>('/api/v1/info'),
    ]);

    return {
      health: healthRes.data,
      info: infoRes.data,
    };
  } catch (error) {
    throw new Error(extractApiErrorMessage(error, 'Python NLP Service'));
  }
}
