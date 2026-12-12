import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { changeUserPassword } from '@/services/authService';

export function SecuritySettingsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleChangePassword = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    if (newPassword.length < 8) {
      setFeedback({
        type: 'error',
        message: 'New password must be at least 8 characters.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({
        type: 'error',
        message: 'New passwords do not match.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await changeUserPassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({ type: 'success', message: res.message });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Unable to change password.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Security & Sessions"
        description="Update your password and manage active authentication sessions."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/settings/profile">Profile Settings</Link>
          </Button>
        }
      />

      {feedback ? (
        <Alert variant={feedback.type === 'success' ? 'success' : 'error'}>
          {feedback.message}
        </Alert>
      ) : null}

      <div className="rounded-lg border border-[#E6EBE8] bg-white p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#202C35]">
          Change Password
        </h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="sec-current-password"
              className="block text-xs font-medium text-[#202C35]"
            >
              Current Password
            </label>
            <Input
              id="sec-current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sec-new-password"
              className="block text-xs font-medium text-[#202C35]"
            >
              New Password (min. 8 characters)
            </label>
            <Input
              id="sec-new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="sec-confirm-password"
              className="block text-xs font-medium text-[#202C35]"
            >
              Confirm New Password
            </label>
            <Input
              id="sec-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" disabled={submitting}>
            {submitting ? 'Updating...' : 'Update Password'}
          </Button>
        </form>
      </div>

      <div className="rounded-lg border border-[#E6EBE8] bg-white p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 text-[#347F76]"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[#202C35]">
              Token Storage &amp; Refresh Security
            </h2>
            <p className="text-xs leading-relaxed text-[#718096]">
              Short-lived JWT access tokens are kept in memory only, and
              long-lived refresh tokens rotate in an HttpOnly cookie.
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void handleLogout()}
          className="shrink-0"
        >
          Sign Out &amp; Revoke Cookie
        </Button>
      </div>
    </div>
  );
}
