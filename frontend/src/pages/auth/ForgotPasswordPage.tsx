import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { EvidaraLogo } from '@/components/common/EvidaraLogo';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { requestPasswordReset } from '@/services/authService';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email.trim().includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await requestPasswordReset(email.trim());
      setSuccessMessage(response.message);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to process request.',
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
            Back to Sign In
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-[#E6EBE8] bg-white p-8 shadow-[0_2px_12px_rgba(32,44,53,0.04)] space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-[#202C35]">
              Reset your password
            </h1>
            <p className="text-sm text-[#718096]">
              Enter your registered email address to request a time-limited
              password reset token.
            </p>
          </div>

          {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}
          {successMessage ? (
            <Alert variant="success">{successMessage}</Alert>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="forgot-email"
                className="block text-xs font-medium text-[#202C35]"
              >
                Email Address
              </label>
              <Input
                id="forgot-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="researcher@institution.org"
                required
              />
            </div>

            <Button type="submit" className="w-full h-10" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Send Reset Instructions'}
            </Button>
          </form>

          <p className="text-center text-xs text-[#718096]">
            Already have a reset token?{' '}
            <Link
              to="/reset-password"
              className="font-medium text-[#347F76] hover:underline"
            >
              Enter reset token
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
