import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EvidaraLogo } from '@/components/common/EvidaraLogo';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { resendVerificationEmail, verifyEmailToken } from '@/services/authService';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get('token') ?? '';

  const [token, setToken] = useState(initialToken);
  const [resendEmail, setResendEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!initialToken) return;
    let mounted = true;
    async function verifyFromUrl() {
      setSubmitting(true);
      setErrorMessage(null);
      try {
        const res = await verifyEmailToken(initialToken);
        if (mounted) setStatusMessage(res.message);
      } catch (error) {
        if (mounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Email verification failed.',
          );
        }
      } finally {
        if (mounted) setSubmitting(false);
      }
    }
    void verifyFromUrl();
    return () => {
      mounted = false;
    };
  }, [initialToken]);

  const handleVerifySubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    if (!token.trim()) {
      setErrorMessage('Please enter a verification token.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await verifyEmailToken(token.trim());
      setStatusMessage(res.message);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Verification failed.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);
    if (!resendEmail.trim().includes('@')) {
      setErrorMessage('Enter a valid email address to resend verification.');
      return;
    }
    setResending(true);
    try {
      const res = await resendVerificationEmail(resendEmail.trim());
      setStatusMessage(res.message);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to resend verification.',
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] text-[#202C35]">
      <header className="w-full border-b border-[#E6EBE8] bg-white">
        <div className="mx-auto flex min-h-[72px] max-w-[1380px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <EvidaraLogo to="/" />
          <Link
            to="/dashboard"
            className="text-sm font-medium text-[#347F76] hover:underline"
          >
            Dashboard
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-[#E6EBE8] bg-white p-8 shadow-[0_2px_12px_rgba(32,44,53,0.04)] space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-[#202C35]">
              Verify your email
            </h1>
            <p className="text-sm text-[#718096]">
              Confirm your email address using a verification token or request a
              new verification message.
            </p>
          </div>

          {errorMessage ? <Alert variant="error">{errorMessage}</Alert> : null}
          {statusMessage ? (
            <Alert variant="success">{statusMessage}</Alert>
          ) : null}

          <form onSubmit={handleVerifySubmit} className="space-y-3" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="verify-token"
                className="block text-xs font-medium text-[#202C35]"
              >
                Verification Token
              </label>
              <Input
                id="verify-token"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste verification token"
              />
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Verifying...' : 'Verify Email'}
            </Button>
          </form>

          <div className="border-t border-[#E6EBE8] pt-5 space-y-3">
            <p className="text-xs font-semibold text-[#202C35]">
              Need a new verification link?
            </p>
            <form onSubmit={handleResendSubmit} className="flex gap-2" noValidate>
              <Input
                type="email"
                aria-label="Email address for verification resend"
                value={resendEmail}
                onChange={(e) => setResendEmail(e.target.value)}
                placeholder="researcher@institution.org"
              />
              <Button
                type="submit"
                variant="outline"
                disabled={resending}
                className="shrink-0"
              >
                {resending ? 'Sending...' : 'Resend'}
              </Button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
