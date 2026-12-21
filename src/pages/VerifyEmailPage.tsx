import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, KeyRound, MailCheck, RefreshCw } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { authApiRequest } from '../services/authApi';
import { useAuth } from '../hooks/useAuth';
import { Logo } from '../components/Logo';

interface VerifyState {
  mode: 'login' | 'signup';
  email: string;
  maskedEmail?: string;
  challengeId?: string;
  rememberMe?: boolean;
  displayName?: string;
  resendCooldownSeconds?: number;
}

export function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { completeAuthenticatedSession, markVerifiedFromSignup } = useAuth();
  const initialState = (location.state ?? null) as VerifyState | null;

  const [mode] = useState<'login' | 'signup'>(initialState?.mode ?? 'login');
  const [email] = useState(initialState?.email ?? '');
  const [maskedEmail] = useState(initialState?.maskedEmail ?? initialState?.email ?? '');
  const [challengeId, setChallengeId] = useState(initialState?.challengeId ?? '');
  const [displayName] = useState(initialState?.displayName);

  const [code, setCode] = useState('');
  const [cooldown, setCooldown] = useState(initialState?.resendCooldownSeconds ?? 60);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  if (!email) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
        <div className="glass-panel w-full space-y-4 rounded-3xl p-8 text-center">
          <h1 className="text-xl font-bold text-white">Verify Your Email</h1>
          <p className="text-xs text-slate-300">
            Start from Sign In or Create Account so we can send a secure verification code to your email.
          </p>
          <Link
            to="/login"
            className="inline-block rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-sm font-bold text-white"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    const cleaned = code.replace(/\D/g, '').slice(0, 8);
    if (cleaned.length < 6 || cleaned.length > 8) {
      setError('Please enter the verification code from your email (6 to 8 digits).');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        if (!challengeId) {
          throw new Error('Verification session expired. Please sign in again.');
        }
        const verified = await authApiRequest<{
          accessToken: string;
          refreshToken: string;
          rememberMe: boolean;
        }>('/verify-login-code', {
          method: 'POST',
          requireAuth: false,
          body: { challengeId, code: cleaned },
        });
        const dash = await completeAuthenticatedSession({
          accessToken: verified.accessToken,
          refreshToken: verified.refreshToken,
          rememberMe: verified.rememberMe,
        });
        navigate(dash && !dash.profile.onboardingCompleted ? '/onboarding' : '/home', {
          replace: true,
        });
      } else {
        if (!supabase) {
          throw new Error('Email service is not configured yet. Please contact the administrator.');
        }
        const { error: otpErr } = await supabase.auth.verifyOtp({
          email,
          token: cleaned,
          type: 'signup',
        });
        if (otpErr) {
          const msg = otpErr.message.toLowerCase();
          if (msg.includes('expired')) {
            throw new Error('Code expired. Please request a new code.');
          }
          throw new Error('Incorrect verification code. Please try again.');
        }
        await markVerifiedFromSignup(displayName);
        navigate('/onboarding', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Incorrect verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setError(null);
    setInfo(null);
    try {
      if (mode === 'login') {
        const res = await authApiRequest<{
          challengeId: string;
          resendCooldownSeconds: number;
        }>('/resend-login-code', {
          method: 'POST',
          requireAuth: false,
          body: { challengeId },
        });
        setChallengeId(res.challengeId);
        setCooldown(res.resendCooldownSeconds);
        setCode('');
        setInfo('A new 6-digit verification code has been sent. Previous codes are no longer valid.');
      } else {
        if (!supabase) throw new Error('Email service is not configured yet. Please contact the administrator.');
        const { error: resendErr } = await supabase.auth.resend({
          type: 'signup',
          email,
        });
        if (resendErr) throw resendErr;
        setCooldown(60);
        setCode('');
        setInfo('A new confirmation code has been sent to your email.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend verification code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-4 py-10">
      <div className="glass-panel w-full space-y-5 rounded-3xl p-6 sm:p-8">
        <div className="text-center">
          <div className="mb-3 flex justify-center">
            <Logo />
          </div>
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300">
            <MailCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Verify Your Email</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            Enter the verification code sent to{' '}
            <strong className="text-cyan-200">{maskedEmail || email}</strong>.
          </p>
        </div>

        {info && (
          <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-100">
            {info}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-100"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label htmlFor="verify-code" className="block text-xs font-semibold text-slate-200">
              Verification code
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                id="verify-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={8}
                autoFocus
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 8))}
                placeholder="000000"
                className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-center font-mono text-xl tracking-[0.45em] text-white placeholder-slate-600 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || code.length < 6}
            className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-55"
          >
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-4 text-xs">
          <Link
            to={mode === 'signup' ? '/signup' : '/login'}
            state={{ email, initialTab: mode }}
            className="text-slate-400 hover:text-white"
          >
            Change Email
          </Link>

          <button
            type="button"
            disabled={cooldown > 0 || resending}
            onClick={() => void handleResend()}
            className="inline-flex items-center gap-1.5 font-semibold text-cyan-300 disabled:text-slate-500"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
            <span>{cooldown > 0 ? `Resend Code (${cooldown}s)` : 'Resend Code'}</span>
          </button>
        </div>

        <div className="text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-cyan-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
