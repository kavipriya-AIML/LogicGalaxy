import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSignIn, useSignUp } from '@clerk/react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { ApiError } from '../services/apiClient';
import { authApiRequest } from '../services/authApi';
import { isClerkConfigured, useAuth } from '../hooks/useAuth';
import {
  getPasswordChecks,
  isPasswordStrong,
  isValidEmailFormat,
  mapClerkAuthError,
} from '../utils/authMessages';
import { Logo } from '../components/Logo';

function splitDisplayName(fullName: string): { firstName: string; lastName?: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: '' };
  if (parts.length === 1) return { firstName: parts[0] };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
}

function ClerkLoginView({ initialTab }: { initialTab?: 'signin' | 'signup' }) {
  const { user, isSessionVerified, loading: restoring, dashboard, dashboardError, signOut } = useAuth();
  const { signIn, fetchStatus: signInFetchStatus } = useSignIn();
  const { signUp, fetchStatus: signUpFetchStatus } = useSignUp();
  const navigate = useNavigate();
  const location = useLocation();
  const locState = (location.state ?? {}) as { notice?: string; email?: string; focusLogin?: boolean };

  const [interruptionNotice, setInterruptionNotice] = useState<string | null>(() => {
    if (locState.notice) return locState.notice;
    try {
      const saved = sessionStorage.getItem('lg_interruption_notice');
      if (saved) {
        sessionStorage.removeItem('lg_interruption_notice');
        return saved;
      }
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    if (locState.notice) setInterruptionNotice(locState.notice);
  }, [locState.notice]);

  const activeTab: 'signin' | 'signup' = location.pathname.startsWith('/signup')
    ? 'signup'
    : location.pathname.startsWith('/login')
    ? 'signin'
    : initialTab ?? 'signin';

  // Sign In state
  const [signInEmail, setSignInEmail] = useState(locState.email ?? '');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPw, setShowSignInPw] = useState(false);

  // Rare provider-requested second-factor check (distinct from registration verification)
  const [mfaStep, setMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaCooldown, setMfaCooldown] = useState(0);

  // Create Account state
  const [fullName, setFullName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignUpPw, setShowSignUpPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  // First-time signup email verification state (pending ONLY until verified once)
  const [verifyPending, setVerifyPending] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [alreadyRegisteredEmail, setAlreadyRegisteredEmail] = useState<string | null>(null);

  const busy = submitting || signInFetchStatus === 'fetching' || signUpFetchStatus === 'fetching';

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setInterval(() => setResendCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [resendCooldown]);

  useEffect(() => {
    if (mfaCooldown <= 0) return;
    const t = window.setInterval(() => setMfaCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [mfaCooldown]);

  // If a new learner returned mid-signup with an unverified email, let them finish verification cleanly
  useEffect(() => {
    if (
      activeTab === 'signup' &&
      !user &&
      signUp?.status === 'missing_requirements' &&
      signUp.emailAddress &&
      !verifyPending
    ) {
      setVerifyEmail(signUp.emailAddress);
      setVerifyPending(true);
      setInfo('Your email verification is still pending. Enter your verification code below to finish setting up your account.');
    }
  }, [activeTab, user, signUp, verifyPending]);

  useEffect(() => {
    if (locState.email) {
      setSignInEmail(locState.email);
    }
  }, [locState.email]);

  useEffect(() => {
    if (user && isSessionVerified && !restoring && dashboard) {
      navigate(dashboard.profile.onboardingCompleted ? '/dashboard' : '/onboarding', {
        replace: true,
      });
    }
  }, [user, isSessionVerified, restoring, dashboard, navigate]);

  const clearFeedback = () => {
    setError(null);
    setInfo(null);
    setAlreadyRegisteredEmail(null);
  };

  const pwChecks = getPasswordChecks(signUpPassword);
  const passwordValid = isPasswordStrong(signUpPassword);
  const passwordsMatch = signUpPassword.length > 0 && signUpPassword === confirmPassword;

  // RETURNING USER: Password sign-in directly to /dashboard (NO automatic email verification code!)
  const handleClerkSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const normalizedEmail = signInEmail.trim().toLowerCase();

    if (!isValidEmailFormat(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!signInPassword) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signIn.password({
        emailAddress: normalizedEmail,
        password: signInPassword,
      });

      if (res.error) {
        const mapped = mapClerkAuthError(res.error, 'signin');
        setError(mapped.message);
        return;
      }

      if (signIn.status === 'complete') {
        const fin = await signIn.finalize();
        if (fin.error) {
          setError(mapClerkAuthError(fin.error, 'signin').message);
          return;
        }
        // AuthProvider detects the active Clerk session, syncs Supabase, and redirects to /dashboard
        return;
      }

      // Respect provider-enforced extra security verification only for unusual sign-ins / MFA accounts
      if (signIn.status === 'needs_second_factor' || signIn.status === 'needs_client_trust') {
        const sendMfa = await signIn.mfa.sendEmailCode();
        if (sendMfa.error) {
          setError(mapClerkAuthError(sendMfa.error, 'signin').message);
          return;
        }
        setMfaStep(true);
        setMfaCooldown(60);
        setInfo(
          'Your authentication provider requested an additional security check for this sign-in. Enter the code sent to your email.'
        );
        return;
      }

      setError('Could not complete sign-in. Please check your credentials or use Forgot password.');
    } catch (err) {
      const mapped = mapClerkAuthError(
        err instanceof Error ? { message: err.message } : undefined,
        'signin'
      );
      setError(mapped.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const cleaned = mfaCode.replace(/\D/g, '');
    if (cleaned.length < 6) {
      setError('Please enter the 6-digit security code.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await signIn.mfa.verifyEmailCode({ code: cleaned });
      if (res.error) {
        setError(mapClerkAuthError(res.error, 'verify').message);
        return;
      }
      if (signIn.status === 'complete') {
        const fin = await signIn.finalize();
        if (fin.error) {
          setError(mapClerkAuthError(fin.error, 'signin').message);
          return;
        }
        setMfaStep(false);
        return;
      }
      setError('Additional verification is still required.');
    } catch (err) {
      setError(mapClerkAuthError(err instanceof Error ? { message: err.message } : undefined, 'verify').message);
    } finally {
      setSubmitting(false);
    }
  };

  // NEW USER: Create Account -> send first-time verification code ONCE -> /onboarding
  const handleClerkSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const normalizedEmail = signUpEmail.trim().toLowerCase();

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmailFormat(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!passwordValid) {
      setError('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (!passwordsMatch) {
      setError('Passwords do not match. Please confirm your password.');
      return;
    }

    setSubmitting(true);
    try {
      const { firstName, lastName } = splitDisplayName(fullName);
      const createRes = await signUp.password({
        emailAddress: normalizedEmail,
        password: signUpPassword,
        firstName,
        ...(lastName ? { lastName } : {}),
      });

      if (createRes.error) {
        const mapped = mapClerkAuthError(createRes.error, 'signup');
        if (mapped.category === 'already_verified') {
          setAlreadyRegisteredEmail(normalizedEmail);
        }
        setError(mapped.message);
        return;
      }

      if (signUp.status === 'complete') {
        const fin = await signUp.finalize();
        if (fin.error) {
          setError(mapClerkAuthError(fin.error, 'signup').message);
          return;
        }
        navigate('/onboarding', { replace: true });
        return;
      }

      // First-time account verification code
      const sendRes = await signUp.verifications.sendEmailCode();
      if (sendRes.error) {
        setError(mapClerkAuthError(sendRes.error, 'signup').message);
        return;
      }

      setVerifyEmail(normalizedEmail);
      setVerifyPending(true);
      setVerifyCode('');
      setResendCooldown(60);
      setInfo(`We sent a 6-digit verification code to ${normalizedEmail}. After verifying once, future sign-ins will only ask for your email and password.`);
    } catch (err) {
      setError(mapClerkAuthError(err instanceof Error ? { message: err.message } : undefined, 'signup').message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifySignUpCode = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const cleaned = verifyCode.replace(/\D/g, '');
    if (cleaned.length < 6) {
      setError('Please enter the 6-digit verification code from your email.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await signUp.verifications.verifyEmailCode({ code: cleaned });
      if (res.error) {
        setError(mapClerkAuthError(res.error, 'verify').message);
        return;
      }

      if (signUp.status === 'complete') {
        const fin = await signUp.finalize();
        if (fin.error) {
          setError(mapClerkAuthError(fin.error, 'verify').message);
          return;
        }
        setVerifyPending(false);
        navigate('/onboarding', { replace: true });
        return;
      }

      setError('Verification is still pending. Please check your code or resend a new one.');
    } catch (err) {
      setError(mapClerkAuthError(err instanceof Error ? { message: err.message } : undefined, 'verify').message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendSignUpCode = async () => {
    if (!verifyPending || resendCooldown > 0 || resending) return;
    setResending(true);
    clearFeedback();
    try {
      const res = await signUp.verifications.sendEmailCode();
      if (res.error) {
        setError(mapClerkAuthError(res.error, 'verify').message);
        return;
      }
      setResendCooldown(60);
      setVerifyCode('');
      setInfo(`A new verification code has been sent to ${verifyEmail}.`);
    } catch (err) {
      setError(mapClerkAuthError(err instanceof Error ? { message: err.message } : undefined, 'verify').message);
    } finally {
      setResending(false);
    }
  };

  const handleChangeSignUpEmail = async () => {
    clearFeedback();
    setVerifyPending(false);
    setVerifyCode('');
    await signUp.reset().catch(() => undefined);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mb-6 space-y-2 text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Welcome to{' '}
          <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">
            LogicGalaxy
          </span>
        </h1>
        <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
          {activeTab === 'signup'
            ? 'Create your account once with email verification. Returning sign-ins only need your email and password.'
            : 'Sign in with your email and password to go straight to your Dashboard.'}
        </p>
      </div>

      <div className="glass-panel w-full rounded-3xl p-6 sm:p-8">
        {interruptionNotice && (
          <div
            role="status"
            className="mb-4 flex items-start justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-100"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>{interruptionNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setInterruptionNotice(null)}
              className="text-[10px] font-semibold text-amber-200 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        <div
          className="mb-6 grid grid-cols-2 rounded-xl border border-slate-800 bg-space-950/80 p-1 text-xs font-bold"
          role="tablist"
          aria-label="Authentication mode"
        >
          <Link
            to="/login"
            role="tab"
            aria-selected={activeTab === 'signin'}
            onClick={() => {
              clearFeedback();
              setMfaStep(false);
            }}
            className={`rounded-lg py-2.5 text-center transition focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
              activeTab === 'signin'
                ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </Link>
          <Link
            to="/signup"
            role="tab"
            aria-selected={activeTab === 'signup'}
            onClick={() => {
              clearFeedback();
            }}
            className={`rounded-lg py-2.5 text-center transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${
              activeTab === 'signup'
                ? 'bg-violet-500/20 text-violet-200 ring-1 ring-violet-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Create Account
          </Link>
        </div>

        {dashboardError && (
          <div
            role="alert"
            className="mb-4 space-y-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-100"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{dashboardError}</span>
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              className="ml-6 inline-flex items-center rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
            >
              Sign Out &amp; Retry
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 space-y-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-100"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </div>
            {alreadyRegisteredEmail && (
              <Link
                to="/login"
                state={{ email: alreadyRegisteredEmail, focusLogin: true }}
                onClick={clearFeedback}
                className="ml-6 inline-block rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                Go to Sign In →
              </Link>
            )}
          </div>
        )}

        {info && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2.5 text-xs text-cyan-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
            <span>{info}</span>
          </div>
        )}

        {/* SIGN IN TAB */}
        {activeTab === 'signin' && !mfaStep && (
          <form onSubmit={handleClerkSignIn} className="space-y-4">
            <div>
              <label htmlFor="email-input" className="block text-xs font-semibold text-slate-200">
                Email address
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="email-input"
                  type="email"
                  autoComplete="email"
                  required
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  placeholder="learner@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signin-password" className="block text-xs font-semibold text-slate-200">
                Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="signin-password"
                  type={showSignInPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => setShowSignInPw((v) => !v)}
                  aria-label={showSignInPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                >
                  {showSignInPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
            >
              {busy ? 'Signing in...' : 'Sign In'}
            </button>

            <p className="text-center text-[11px] text-slate-400">
              Verified accounts open the Dashboard directly — no repeated email code needed on normal sign-in.
            </p>
          </form>
        )}

        {/* RARE PROVIDER-ENFORCED SECURITY CHECK */}
        {activeTab === 'signin' && mfaStep && (
          <form onSubmit={handleVerifyMfa} className="space-y-4">
            <div className="flex items-start gap-2 rounded-xl border border-violet-500/35 bg-violet-500/10 p-3 text-xs text-violet-100">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
              <span>Additional security check requested by authentication provider.</span>
            </div>
            <div>
              <label htmlFor="mfa-code" className="block text-xs font-semibold text-slate-200">
                6-digit security code
              </label>
              <div className="relative mt-1">
                <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="mfa-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-center font-mono text-lg tracking-[0.4em] text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy || mfaCode.length < 6}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {busy ? 'Verifying...' : 'Verify Security Code'}
            </button>
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setMfaStep(false);
                  setMfaCode('');
                  clearFeedback();
                }}
                className="text-slate-400 hover:text-white"
              >
                ← Back to Sign In
              </button>
              <button
                type="button"
                disabled={mfaCooldown > 0}
                onClick={async () => {
                  await signIn.mfa.sendEmailCode().catch(() => undefined);
                  setMfaCooldown(60);
                  setInfo('A new security code has been sent.');
                }}
                className="font-semibold text-cyan-300 disabled:text-slate-500"
              >
                {mfaCooldown > 0 ? `Resend (${mfaCooldown}s)` : 'Resend Code'}
              </button>
            </div>
          </form>
        )}

        {/* CREATE ACCOUNT TAB */}
        {activeTab === 'signup' && !verifyPending && (
          <form onSubmit={handleClerkSignUp} className="space-y-4">
            <div>
              <label htmlFor="clerk-signup-name" className="block text-xs font-semibold text-slate-200">
                Full name
              </label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="clerk-signup-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="clerk-signup-email" className="block text-xs font-semibold text-slate-200">
                Email address
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="clerk-signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  placeholder="learner@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="clerk-signup-password" className="block text-xs font-semibold text-slate-200">
                Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="clerk-signup-password"
                  type={showSignUpPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
                />
                <button
                  type="button"
                  onClick={() => setShowSignUpPw((v) => !v)}
                  aria-label={showSignUpPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                >
                  {showSignUpPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1 text-[10px]">
                {[
                  { ok: pwChecks.length, label: '8+ characters' },
                  { ok: pwChecks.upper, label: '1 uppercase letter' },
                  { ok: pwChecks.lower, label: '1 lowercase letter' },
                  { ok: pwChecks.number, label: '1 number' },
                ].map((c) => (
                  <span key={c.label} className={c.ok ? 'text-emerald-300' : 'text-slate-500'}>
                    {c.ok ? '✓' : '○'} {c.label}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="clerk-signup-confirm" className="block text-xs font-semibold text-slate-200">
                Confirm password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="clerk-signup-confirm"
                  type={showConfirmPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw((v) => !v)}
                  aria-label={showConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                >
                  {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {confirmPassword.length > 0 && !passwordsMatch && (
                <p className="mt-1 text-[10px] text-rose-300">Passwords do not match.</p>
              )}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
            >
              {busy ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        {/* FIRST-TIME EMAIL VERIFICATION (only shown while new account verification is pending) */}
        {activeTab === 'signup' && verifyPending && (
          <form onSubmit={handleVerifySignUpCode} className="space-y-4">
            <p className="text-center text-xs text-slate-300">
              Enter the 6-digit code sent to <strong className="text-cyan-200">{verifyEmail}</strong> to finish creating your account.
            </p>
            <div>
              <label htmlFor="clerk-verify-code" className="block text-xs font-semibold text-slate-200">
                Verification code
              </label>
              <div className="relative mt-1">
                <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="clerk-verify-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  autoFocus
                  required
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-center font-mono text-xl tracking-[0.45em] text-white placeholder-slate-600 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy || verifyCode.length < 6}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
            >
              {busy ? 'Verifying...' : 'Verify & Continue'}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3 text-xs">
              <button
                type="button"
                onClick={() => void handleChangeSignUpEmail()}
                className="text-slate-400 hover:text-white"
              >
                Change Email
              </button>
              <button
                type="button"
                disabled={resendCooldown > 0 || resending}
                onClick={() => void handleResendSignUpCode()}
                className="inline-flex items-center gap-1.5 font-semibold text-cyan-300 disabled:text-slate-500"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
                <span>{resendCooldown > 0 ? `Resend Code (${resendCooldown}s)` : 'Resend Code'}</span>
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 flex justify-center border-t border-slate-800/70 pt-3">
          <Link
            to="/forgot-password"
            className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
          >
            Forgot password? Reset with email code →
          </Link>
        </div>
      </div>
    </div>
  );
}

export function LoginPage({ initialTab }: { initialTab?: 'signin' | 'signup' }) {
  return isClerkConfigured ? (
    <ClerkLoginView initialTab={initialTab} />
  ) : (
    <FallbackLoginView initialTab={initialTab} />
  );
}

function FallbackLoginView({ initialTab }: { initialTab?: 'signin' | 'signup' }) {
  const { user, isSessionVerified, loading: restoring, dashboard } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locState = (location.state ?? {}) as {
    focusLogin?: boolean;
    initialTab?: 'signin' | 'signup';
    notice?: string;
    email?: string;
  };

  const [mode, setMode] = useState<'signin' | 'signup'>(
    initialTab ?? locState.initialTab ?? (location.pathname === '/signup' ? 'signup' : 'signin')
  );

  // Sign In state
  const [signInEmail, setSignInEmail] = useState(locState.email ?? '');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Create Account state
  const [studentName, setStudentName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [existingAccountEmail, setExistingAccountEmail] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(locState.notice ?? null);

  useEffect(() => {
    if (locState.focusLogin) {
      setMode('signin');
      setError(null);
      setUnverifiedEmail(null);
      setExistingAccountEmail(null);
      setTimeout(() => {
        document.getElementById('email-input')?.focus();
      }, 30);
    }
  }, [location.key, locState.focusLogin]);

  useEffect(() => {
    if (user && isSessionVerified && !restoring && dashboard) {
      navigate(dashboard.profile.onboardingCompleted ? '/dashboard' : '/onboarding', {
        replace: true,
      });
    }
  }, [user, isSessionVerified, restoring, dashboard, navigate]);

  const pwChecks = getPasswordChecks(signUpPassword);
  const passwordValid = pwChecks.length && pwChecks.upper && pwChecks.lower && pwChecks.number;
  const passwordsMatch = signUpPassword.length > 0 && signUpPassword === confirmPassword;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUnverifiedEmail(null);
    setExistingAccountEmail(null);
    setNotice(null);

    if (!signInEmail.trim() || !signInPassword) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const normalizedEmail = signInEmail.trim().toLowerCase();
      const challenge = await authApiRequest<{
        challengeId: string;
        maskedEmail: string;
        expiresInSeconds: number;
        resendCooldownSeconds: number;
      }>('/login', {
        method: 'POST',
        requireAuth: false,
        body: {
          email: normalizedEmail,
          password: signInPassword,
          rememberMe,
        },
      });

      navigate('/verify-email', {
        state: {
          mode: 'login',
          email: normalizedEmail,
          maskedEmail: challenge.maskedEmail,
          challengeId: challenge.challengeId,
          rememberMe,
          resendCooldownSeconds: challenge.resendCooldownSeconds,
        },
      });
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EMAIL_NOT_CONFIRMED') {
        setUnverifiedEmail(signInEmail.trim().toLowerCase());
        setError('Please verify your email address before signing in.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUnverifiedEmail(null);
    setExistingAccountEmail(null);
    setNotice(null);

    if (!studentName.trim()) {
      setError('Please enter your student name.');
      return;
    }
    if (!signUpEmail.trim()) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!passwordValid) {
      setError('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (!passwordsMatch) {
      setError('Passwords do not match. Please confirm your password.');
      return;
    }
    if (!supabase) {
      setError('Email service is not configured yet. Please contact the administrator.');
      return;
    }

    setLoading(true);
    try {
      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: signUpEmail.trim().toLowerCase(),
        password: signUpPassword,
        options: {
          data: { display_name: studentName.trim() },
        },
      });

      if (signUpErr) {
        const lower = signUpErr.message.toLowerCase();
        if (lower.includes('already registered') || lower.includes('already exists')) {
          throw new Error('Could not complete signup with that email. Try signing in or using Forgot Password.');
        }
        throw signUpErr;
      }

      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        const normalized = signUpEmail.trim().toLowerCase();
        setExistingAccountEmail(normalized);
        setError('This email is already registered and verified. Sign in to receive your verification code.');
        return;
      }

      if (data.session) {
        await supabase.auth.signOut().catch(() => undefined);
      }

      navigate('/verify-email', {
        state: {
          mode: 'signup',
          email: signUpEmail.trim().toLowerCase(),
          displayName: studentName.trim(),
          resendCooldownSeconds: 60,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create account right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mb-6 space-y-2 text-center">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Welcome to{' '}
          <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">
            LogicGalaxy
          </span>
        </h1>
        <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
          Sign in or create your student account to explore your skills and personal 3D universe.
        </p>
      </div>

      <div className="glass-panel w-full rounded-3xl p-6 sm:p-8">
        {/* Tabs */}
        <div
          className="mb-6 grid grid-cols-2 rounded-xl border border-slate-800 bg-space-950/80 p-1 text-xs font-bold"
          role="tablist"
          aria-label="Authentication mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => {
              setMode('signin');
              setError(null);
              setUnverifiedEmail(null);
              setExistingAccountEmail(null);
              setTimeout(() => document.getElementById('email-input')?.focus(), 20);
            }}
            className={`rounded-lg py-2.5 transition focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
              mode === 'signin'
                ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => {
              setMode('signup');
              setError(null);
              setUnverifiedEmail(null);
              setExistingAccountEmail(null);
            }}
            className={`rounded-lg py-2.5 transition focus:outline-none focus:ring-2 focus:ring-violet-400 ${
              mode === 'signup'
                ? 'bg-violet-500/20 text-violet-200 ring-1 ring-violet-500/40'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {notice && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 space-y-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-100"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </div>
            {unverifiedEmail && (
              <button
                type="button"
                onClick={() =>
                  navigate('/verify-email', {
                    state: {
                      mode: 'signup',
                      email: unverifiedEmail,
                      resendCooldownSeconds: 0,
                    },
                  })
                }
                className="ml-6 inline-flex items-center rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                Verify your email →
              </button>
            )}
            {existingAccountEmail && (
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setSignInEmail(existingAccountEmail);
                  setError(null);
                  setExistingAccountEmail(null);
                  setTimeout(() => document.getElementById('signin-password')?.focus(), 30);
                }}
                className="ml-6 inline-flex items-center rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                Sign In with this email →
              </button>
            )}
          </div>
        )}

        {mode === 'signin' ? (
          <form onSubmit={handleSignIn} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email-input" className="block text-xs font-semibold text-slate-200">
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="email-input"
                  type="email"
                  autoComplete="email"
                  required
                  value={signInEmail}
                  onChange={(e) => setSignInEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signin-password" className="block text-xs font-semibold text-slate-200">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="signin-password"
                  type={showSignInPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={signInPassword}
                  onChange={(e) => setSignInPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                />
                <button
                  type="button"
                  onClick={() => setShowSignInPassword((v) => !v)}
                  aria-label={showSignInPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white focus:outline-none"
                >
                  {showSignInPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex cursor-pointer items-center gap-2 text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-space-950 accent-cyan-400"
                />
                <span>Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="font-semibold text-cyan-300 hover:text-cyan-200 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
            >
              {loading ? 'Checking credentials...' : 'Sign In'}
            </button>

            <p className="text-center text-[11px] text-slate-400">
              After verifying your password, we send a real 6-digit verification code to your email for every login.
            </p>
          </form>
        ) : (
          <form onSubmit={handleCreateAccount} className="space-y-3.5" noValidate>
            <div>
              <label htmlFor="signup-name" className="block text-xs font-semibold text-slate-200">
                Student name
              </label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="signup-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-xs font-semibold text-slate-200">
                Email address
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={signUpEmail}
                  onChange={(e) => setSignUpEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-xs font-semibold text-slate-200">
                Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="signup-password"
                  type={showSignUpPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={signUpPassword}
                  onChange={(e) => setSignUpPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
                />
                <button
                  type="button"
                  onClick={() => setShowSignUpPassword((v) => !v)}
                  aria-label={showSignUpPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                >
                  {showSignUpPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1 text-[10px]">
                {[
                  [pwChecks.length, '8+ characters'],
                  [pwChecks.upper, '1 uppercase letter'],
                  [pwChecks.lower, '1 lowercase letter'],
                  [pwChecks.number, '1 number'],
                ].map(([ok, label]) => (
                  <span key={String(label)} className={ok ? 'text-emerald-300' : 'text-slate-500'}>
                    {ok ? '✓' : '○'} {label}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="signup-confirm" className="block text-xs font-semibold text-slate-200">
                Confirm password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="signup-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none focus:ring-1 focus:ring-violet-400"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {confirmPassword.length > 0 && !passwordsMatch && (
                <p className="mt-1 text-[10px] text-rose-300">Passwords do not match.</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>

            <p className="text-center text-[11px] text-slate-400">
              Email confirmation is required before entering LogicGalaxy. Passwords are managed securely by Supabase Auth.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
