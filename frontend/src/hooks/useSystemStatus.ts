import { useCallback, useEffect, useState } from 'react';
import { fetchBackendStatus, fetchNlpStatus } from '@/services/systemService';
import type {
  BackendHealthData,
  BackendInfoData,
  NlpHealthData,
  NlpInfoData,
  ServiceDiagnostic,
} from '@/types/system';

const INITIAL_BACKEND_DIAGNOSTIC: ServiceDiagnostic<
  BackendHealthData,
  BackendInfoData
> = {
  state: 'loading',
  health: null,
  info: null,
  errorMessage: null,
  checkedAt: null,
};

const INITIAL_NLP_DIAGNOSTIC: ServiceDiagnostic<NlpHealthData, NlpInfoData> = {
  state: 'loading',
  health: null,
  info: null,
  errorMessage: null,
  checkedAt: null,
};

export interface UseSystemStatusResult {
  backend: ServiceDiagnostic<BackendHealthData, BackendInfoData>;
  nlp: ServiceDiagnostic<NlpHealthData, NlpInfoData>;
  refresh: () => Promise<void>;
}

export function useSystemStatus(): UseSystemStatusResult {
  const [backend, setBackend] = useState<
    ServiceDiagnostic<BackendHealthData, BackendInfoData>
  >(INITIAL_BACKEND_DIAGNOSTIC);
  const [nlp, setNlp] = useState<ServiceDiagnostic<NlpHealthData, NlpInfoData>>(
    INITIAL_NLP_DIAGNOSTIC,
  );

  const checkBackend = useCallback(async () => {
    setBackend((prev) => ({ ...prev, state: 'loading', errorMessage: null }));
    try {
      const result = await fetchBackendStatus();
      setBackend({
        state: 'connected',
        health: result.health,
        info: result.info,
        errorMessage: null,
        checkedAt: new Date().toISOString(),
      });
    } catch (error) {
      setBackend({
        state: 'error',
        health: null,
        info: null,
        errorMessage:
          error instanceof Error ? error.message : 'Unable to reach Java Backend.',
        checkedAt: new Date().toISOString(),
      });
    }
  }, []);

  const checkNlp = useCallback(async () => {
    setNlp((prev) => ({ ...prev, state: 'loading', errorMessage: null }));
    try {
      const result = await fetchNlpStatus();
      setNlp({
        state: 'connected',
        health: result.health,
        info: result.info,
        errorMessage: null,
        checkedAt: new Date().toISOString(),
      });
    } catch (error) {
      setNlp({
        state: 'error',
        health: null,
        info: null,
        errorMessage:
          error instanceof Error
            ? error.message
            : 'Unable to reach Python NLP Service.',
        checkedAt: new Date().toISOString(),
      });
    }
  }, []);

  const refresh = useCallback(async () => {
    await Promise.all([checkBackend(), checkNlp()]);
  }, [checkBackend, checkNlp]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { backend, nlp, refresh };
}
