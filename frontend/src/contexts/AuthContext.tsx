import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  registerUnauthorizedHandler,
  setAccessToken,
} from '@/services/apiClient';
import * as authService from '@/services/authService';
import * as workspaceService from '@/services/workspaceService';
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  UserProfile,
} from '@/types/auth';
import type { CreateWorkspacePayload, Workspace } from '@/types/workspace';

const ACTIVE_WORKSPACE_KEY = 'evidara_active_workspace_id';

export interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  workspacesLoading: boolean;
  workspacesError: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (fullName: string) => Promise<UserProfile>;
  selectWorkspace: (workspaceId: string) => void;
  refreshWorkspaces: () => Promise<Workspace[]>;
  createWorkspace: (payload: CreateWorkspacePayload) => Promise<Workspace>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredWorkspaceId(): string | null {
  try {
    return window.sessionStorage.getItem(ACTIVE_WORKSPACE_KEY);
  } catch {
    return null;
  }
}

function storeActiveWorkspaceId(workspaceId: string | null): void {
  try {
    if (workspaceId) {
      window.sessionStorage.setItem(ACTIVE_WORKSPACE_KEY, workspaceId);
    } else {
      window.sessionStorage.removeItem(ACTIVE_WORKSPACE_KEY);
    }
  } catch {
    // Ignore storage unavailability in restricted browser modes
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string | null>(() =>
    readStoredWorkspaceId(),
  );
  const [workspacesLoading, setWorkspacesLoading] = useState(false);
  const [workspacesError, setWorkspacesError] = useState<string | null>(null);

  const clearSessionState = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setWorkspaces([]);
    setActiveWorkspaceId(null);
    setWorkspacesError(null);
    storeActiveWorkspaceId(null);
  }, []);

  const refreshWorkspaces = useCallback(async (): Promise<Workspace[]> => {
    setWorkspacesLoading(true);
    setWorkspacesError(null);
    try {
      const list = await workspaceService.listWorkspaces();
      setWorkspaces(list);
      setActiveWorkspaceId((currentId) => {
        const matched = list.find((w) => w.id === currentId);
        const resolvedId = matched?.id ?? list[0]?.id ?? null;
        storeActiveWorkspaceId(resolvedId);
        return resolvedId;
      });
      return list;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load workspaces';
      setWorkspacesError(message);
      return [];
    } finally {
      setWorkspacesLoading(false);
    }
  }, []);

  const applyAuthenticatedSession = useCallback(
    async (session: AuthResponse) => {
      setAccessToken(session.accessToken);
      setUser(session.user);
      await refreshWorkspaces();
    },
    [refreshWorkspaces],
  );

  useEffect(() => {
    registerUnauthorizedHandler(clearSessionState);
    return () => registerUnauthorizedHandler(null);
  }, [clearSessionState]);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const session = await authService.refreshSession();
        if (!active) return;
        setAccessToken(session.accessToken);
        setUser(session.user);
        await refreshWorkspaces();
      } catch {
        if (!active) return;
        clearSessionState();
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    }
    void bootstrap();
    return () => {
      active = false;
    };
  }, [clearSessionState, refreshWorkspaces]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const session = await authService.loginUser(payload);
      await applyAuthenticatedSession(session);
    },
    [applyAuthenticatedSession],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const session = await authService.registerUser(payload);
      await applyAuthenticatedSession(session);
    },
    [applyAuthenticatedSession],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logoutUser();
    } finally {
      clearSessionState();
    }
  }, [clearSessionState]);

  const refreshProfile = useCallback(async () => {
    const profile = await authService.fetchCurrentUser();
    setUser(profile);
  }, []);

  const updateProfile = useCallback(async (fullName: string) => {
    const updated = await authService.updateCurrentUserProfile(fullName);
    setUser(updated);
    return updated;
  }, []);

  const selectWorkspace = useCallback(
    (workspaceId: string) => {
      const exists = workspaces.some((w) => w.id === workspaceId);
      if (exists) {
        setActiveWorkspaceId(workspaceId);
        storeActiveWorkspaceId(workspaceId);
      }
    },
    [workspaces],
  );

  const createWorkspace = useCallback(
    async (payload: CreateWorkspacePayload): Promise<Workspace> => {
      const created = await workspaceService.createWorkspace(payload);
      await refreshWorkspaces();
      setActiveWorkspaceId(created.id);
      storeActiveWorkspaceId(created.id);
      return created;
    },
    [refreshWorkspaces],
  );

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0] ?? null,
    [workspaces, activeWorkspaceId],
  );

  const value: AuthContextValue = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      workspaces,
      activeWorkspace,
      workspacesLoading,
      workspacesError,
      login,
      register,
      logout,
      refreshProfile,
      updateProfile,
      selectWorkspace,
      refreshWorkspaces,
      createWorkspace,
    }),
    [
      user,
      isInitializing,
      workspaces,
      activeWorkspace,
      workspacesLoading,
      workspacesError,
      login,
      register,
      logout,
      refreshProfile,
      updateProfile,
      selectWorkspace,
      refreshWorkspaces,
      createWorkspace,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
