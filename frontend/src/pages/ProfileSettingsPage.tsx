import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { resendVerificationEmail } from '@/services/authService';

export function ProfileSettingsPage() {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [saving, setSaving] = useState(false);
  const [resending, setResending] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    if (fullName.trim().length < 2) {
      setFeedback({
        type: 'error',
        message: 'Full name must be at least 2 characters.',
      });
      return;
    }
    setSaving(true);
    try {
      await updateProfile(fullName.trim());
      setFeedback({ type: 'success', message: 'Profile updated successfully.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error ? error.message : 'Unable to update profile.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user?.email) return;
    setFeedback(null);
    setResending(true);
    try {
      const res = await resendVerificationEmail(user.email);
      setFeedback({ type: 'success', message: res.message });
    } catch (error) {
      setFeedback({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to queue verification email.',
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Profile Settings"
        description="Manage your Evidara researcher identity and email verification status."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/settings/security">Security Settings</Link>
          </Button>
        }
      />

      {feedback ? (
        <Alert variant={feedback.type === 'success' ? 'success' : 'error'}>
          {feedback.message}
        </Alert>
      ) : null}

      <div className="rounded-lg border border-[#E6EBE8] bg-white p-6 space-y-5">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="profile-full-name"
              className="block text-xs font-medium text-[#202C35]"
            >
              Full Name
            </label>
            <Input
              id="profile-full-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#202C35]">
              Registered Email
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <Input value={user?.email ?? ''} disabled className="max-w-sm" />
              <Badge variant={user?.emailVerified ? 'teal' : 'neutral'}>
                {user?.emailVerified ? 'Verified' : 'Unverified'}
              </Badge>
              {user && !user.emailVerified ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={resending}
                  onClick={() => void handleResendVerification()}
                >
                  {resending ? 'Sending...' : 'Resend Verification'}
                </Button>
              ) : null}
            </div>
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </Button>
        </form>
      </div>
    </div>
  );
}
