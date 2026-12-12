import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/routing/ProtectedRoute';
import { AppShell } from '@/layouts/AppShell';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { VerifyEmailPage } from '@/pages/auth/VerifyEmailPage';
import { ComparisonsPage } from '@/pages/ComparisonsPage';
import { CreateWorkspacePage } from '@/pages/CreateWorkspacePage';
import { DashboardPage } from '@/pages/DashboardPage';
import { DiscoverPapersPage } from '@/pages/DiscoverPapersPage';
import { EvidenceAnalysisPage } from '@/pages/EvidenceAnalysisPage';
import { LandingPage } from '@/pages/LandingPage';
import { MyResearchPage } from '@/pages/MyResearchPage';
import { ProfileSettingsPage } from '@/pages/ProfileSettingsPage';
import { SecuritySettingsPage } from '@/pages/SecuritySettingsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { WorkspacesPage } from '@/pages/WorkspacesPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      {/* Protected Authenticated Workspace Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/research" element={<MyResearchPage />} />
          <Route path="/projects" element={<MyResearchPage />} />
          <Route path="/discover" element={<DiscoverPapersPage />} />
          <Route path="/library" element={<DiscoverPapersPage />} />
          <Route path="/evidence" element={<EvidenceAnalysisPage />} />
          <Route path="/claims" element={<EvidenceAnalysisPage />} />
          <Route path="/comparisons" element={<ComparisonsPage />} />
          <Route path="/workspaces" element={<WorkspacesPage />} />
          <Route path="/workspaces/create" element={<CreateWorkspacePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/profile" element={<ProfileSettingsPage />} />
          <Route path="/settings/security" element={<SecuritySettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
