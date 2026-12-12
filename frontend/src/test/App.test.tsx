import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/routes';
import { AuthProvider } from '@/contexts/AuthContext';
import * as authService from '@/services/authService';
import * as systemService from '@/services/systemService';
import * as workspaceService from '@/services/workspaceService';
import type { UserProfile } from '@/types/auth';
import type { Workspace } from '@/types/workspace';

const MOCK_USER: UserProfile = {
  id: '11111111-1111-1111-1111-111111111111',
  fullName: 'Dr. Ada Lovelace',
  email: 'ada@evidara.org',
  accountStatus: 'ACTIVE',
  emailVerified: true,
  createdAt: '2026-12-12T00:00:00Z',
};

const MOCK_WORKSPACES: Workspace[] = [
  {
    id: 'aaaa1111-1111-1111-1111-111111111111',
    name: 'Cardiovascular Biomarkers',
    slug: 'cardiovascular-biomarkers',
    description: 'Clinical trial meta-review',
    role: 'OWNER',
    memberCount: 2,
    createdBy: MOCK_USER.id,
    createdAt: '2026-12-12T00:00:00Z',
    updatedAt: '2026-12-12T00:00:00Z',
  },
  {
    id: 'bbbb2222-2222-2222-2222-222222222222',
    name: 'Biobank Assay QA',
    slug: 'biobank-assay-qa',
    description: 'Pre-analytical freeze-thaw protocols',
    role: 'MEMBER',
    memberCount: 4,
    createdBy: '22222222-2222-2222-2222-222222222222',
    createdAt: '2026-12-12T00:00:00Z',
    updatedAt: '2026-12-12T00:00:00Z',
  },
];

function renderApp(initialEntries: string[]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('Evidara Phase 2 Auth, Workspaces & Horizontal Navbar UI', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.sessionStorage.clear();

    vi.spyOn(systemService, 'fetchBackendStatus').mockResolvedValue({
      health: {
        applicationName: 'Evidara Backend',
        status: 'UP',
        timestamp: '2026-12-12T00:00:00Z',
        apiVersion: 'v1',
        database: {
          status: 'UP',
          database: 'evidara_db',
          product: 'PostgreSQL 19.0',
          responseTimeMs: 3,
        },
      },
      info: {
        name: 'Evidara Backend',
        version: '0.2.0',
        description: 'Primary Java backend',
        environment: 'local',
        apiVersion: 'v1',
        capabilities: ['auth', 'workspaces'],
      },
    });

    vi.spyOn(systemService, 'fetchNlpStatus').mockResolvedValue({
      health: {
        service: 'evidara-nlp-service',
        status: 'up',
        timestamp: '2026-12-12T00:00:00Z',
        environment: 'development',
        version: '0.1.0',
      },
      info: {
        name: 'Evidara NLP Service',
        version: '0.1.0',
        description: 'NLP foundation',
        environment: 'development',
        phase: 'Phase 1 Foundation',
        prepared_capabilities: ['health'],
      },
    });
  });

  it('renders the public landing page with hero headline and no vertical sidebar', async () => {
    vi.spyOn(authService, 'refreshSession').mockRejectedValue(
      new Error('No active session'),
    );

    renderApp(['/']);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', {
          name: /Understand the evidence behind scientific discoveries\./i,
        }),
      ).toBeInTheDocument();
    });
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });

  it('redirects unauthenticated visitors on protected routes to /login', async () => {
    vi.spyOn(authService, 'refreshSession').mockRejectedValue(
      new Error('No active session'),
    );

    renderApp(['/dashboard']);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Sign in to Evidara/i }),
      ).toBeInTheDocument();
    });
  });

  it('handles login validation/API errors and navigates to dashboard on valid sign-in', async () => {
    vi.spyOn(authService, 'refreshSession').mockRejectedValue(
      new Error('No active session'),
    );
    const loginSpy = vi
      .spyOn(authService, 'loginUser')
      .mockRejectedValueOnce(new Error('Invalid email or password'))
      .mockResolvedValueOnce({
        accessToken: 'jwt-access-token',
        tokenType: 'Bearer',
        expiresInSeconds: 900,
        user: MOCK_USER,
      });
    vi.spyOn(workspaceService, 'listWorkspaces').mockResolvedValue(
      MOCK_WORKSPACES,
    );

    renderApp(['/login']);

    await waitFor(() => {
      expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'ada@evidara.org' },
    });
    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'wrong-pass' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(screen.getByText(/Invalid email or password/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Password/i), {
      target: { value: 'CorrectPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Welcome back, Dr\. Ada Lovelace/i }),
      ).toBeInTheDocument();
    });
    expect(loginSpy).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My Research' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Discover Papers' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Evidence Analysis' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Comparisons' })).toBeInTheDocument();
  });

  it('validates registration form and creates account', async () => {
    vi.spyOn(authService, 'refreshSession').mockRejectedValue(
      new Error('No active session'),
    );
    const registerSpy = vi.spyOn(authService, 'registerUser').mockResolvedValue({
      accessToken: 'jwt-access-token',
      tokenType: 'Bearer',
      expiresInSeconds: 900,
      user: MOCK_USER,
    });
    vi.spyOn(workspaceService, 'listWorkspaces').mockResolvedValue([]);

    renderApp(['/register']);

    await waitFor(() => {
      expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Dr. Ada Lovelace' },
    });
    fireEvent.change(screen.getByLabelText(/Institutional or Work Email/i), {
      target: { value: 'ada@evidara.org' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'StrongPass123!' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: 'Mismatch123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Confirm Password/i), {
      target: { value: 'StrongPass123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    await waitFor(() => {
      expect(registerSpy).toHaveBeenCalledTimes(1);
      expect(
        screen.getByRole('heading', { name: /Create Research Workspace/i }),
      ).toBeInTheDocument();
    });
  });

  it('supports workspace selection, horizontal research tabs, and logout', async () => {
    vi.spyOn(authService, 'refreshSession').mockResolvedValue({
      accessToken: 'jwt-access-token',
      tokenType: 'Bearer',
      expiresInSeconds: 900,
      user: MOCK_USER,
    });
    vi.spyOn(workspaceService, 'listWorkspaces').mockResolvedValue(
      MOCK_WORKSPACES,
    );
    const logoutSpy = vi.spyOn(authService, 'logoutUser').mockResolvedValue();

    renderApp(['/dashboard']);

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Select active workspace/i }),
      ).toHaveTextContent('Cardiovascular Biomarkers');
    });

    // Switch workspace from navbar selector
    fireEvent.click(
      screen.getByRole('button', { name: /Select active workspace/i }),
    );
    fireEvent.click(screen.getAllByText('Biobank Assay QA')[0]);

    expect(
      screen.getByRole('button', { name: /Select active workspace/i }),
    ).toHaveTextContent('Biobank Assay QA');

    // Navigate to My Research and check Research Gaps tab
    fireEvent.click(screen.getByRole('link', { name: 'My Research' }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Biobank Assay QA' }),
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('tab', { name: 'Research Gaps' }));
    expect(
      screen.getByText(/Hypotheses for Human Review/i),
    ).toBeInTheDocument();

    // Logout from profile menu
    fireEvent.click(screen.getByRole('button', { name: /User profile menu/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sign Out/i }));

    await waitFor(() => {
      expect(logoutSpy).toHaveBeenCalledTimes(1);
      expect(
        screen.getByRole('heading', { name: /Sign in to Evidara/i }),
      ).toBeInTheDocument();
    });
  });

  it('renders Discover Papers, Evidence Analysis, Comparisons, and Settings routes cleanly', async () => {
    vi.spyOn(authService, 'refreshSession').mockResolvedValue({
      accessToken: 'jwt-access-token',
      tokenType: 'Bearer',
      expiresInSeconds: 900,
      user: MOCK_USER,
    });
    vi.spyOn(workspaceService, 'listWorkspaces').mockResolvedValue(
      MOCK_WORKSPACES,
    );
    vi.spyOn(workspaceService, 'listWorkspaceMembers').mockResolvedValue([]);
    vi.spyOn(workspaceService, 'listWorkspaceInvitations').mockResolvedValue([]);

    const protectedRoutes: Array<{ path: string; heading: RegExp }> = [
      { path: '/discover', heading: /Discover Papers/i },
      { path: '/evidence', heading: /Evidence Analysis/i },
      { path: '/comparisons', heading: /Comparisons & Contradiction Analysis/i },
      { path: '/workspaces', heading: /Workspaces & Team Access/i },
      { path: '/settings', heading: /Settings & Service Diagnostics/i },
      { path: '/settings/profile', heading: /Profile Settings/i },
      { path: '/settings/security', heading: /Security & Sessions/i },
    ];

    for (const route of protectedRoutes) {
      const { unmount } = renderApp([route.path]);
      await waitFor(() => {
        expect(
          screen.getByRole('heading', { level: 1, name: route.heading }),
        ).toBeInTheDocument();
      });
      unmount();
    }
  });
});
