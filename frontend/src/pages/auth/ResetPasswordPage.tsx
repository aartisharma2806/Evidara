import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EvidaraLogo } from '@/components/common/EvidaraLogo';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { confirmPasswordReset } from '@/services/authService';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(() => searchParams.get('token') ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!token.trim()) {
      setErrorMessage('A valid reset token is required.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await confirmPasswordReset({
        token: token.trim(),
        newPassword,
      });
      setSuccessMessage(response.message);
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to reset password.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] text-[#202C35]">
      <header className="w-full border-b border-[#E6EBE8] bg-white">
        <div className="mx-auto flex min-h-[72px] max-w-[1380px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <EvidaraLogo to="/" />
          <Link
            to="/login"
            className="text-sm font-medium text-[#347F76] hover:underline"
          >
            Sign In
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-[#E6EBE8] bg-white p-8 shadow-[0_2px_12px_rgba(32,44,53,0.04)] space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-[#202C35]">
              Set a new password
            </h1>
            <p className="text-sm text-[#718096]">
              Submitting a valid reset token updates your password and revokes
              all existing refresh sessions.
            </p>
          </div>

          {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}
          {successMessage ? (
            <Alert variant="success">
              {successMessage}{' '}
              <Link to="/login" className="font-semibold underline">
                Sign in now
              </Link>
              .
            </Alert>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="reset-token"
                className="block text-xs font-medium text-[#202C35]"
              >
                Reset Token
              </label>
              <Input
                id="reset-token"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste your password reset token"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reset-new-password"
                className="block text-xs font-medium text-[#202C35]"
              >
                New Password
              </label>
              <Input
                id="reset-new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reset-confirm-password"
                className="block text-xs font-medium text-[#202C35]"
              >
                Confirm New Password
              </label>
              <Input
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
              />
            </div>

            <Button type="submit" className="w-full h-10" disabled={submitting}>
              {submitting ? 'Updating password...' : 'Update Password'}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
