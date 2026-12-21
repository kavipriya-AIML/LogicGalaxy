import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SignIn, SignUp } from '@clerk/react';
import { Eye, EyeOff, Lock, Mail, User, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { ApiError } from '../services/apiClient';
import { authApiRequest } from '../services/authApi';
import { isClerkConfigured, useAuth } from '../hooks/useAuth';
import { Logo } from '../components/Logo';

function getPasswordChecks(password: string) {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
  };
}

function ClerkLoginView({ initialTab }: { initialTab?: 'signin' | 'signup' }) {
  const { user, isSessionVerified, loading: restoring, dashboard, dashboardError, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locState = (location.state ?? {}) as { notice?: string };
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

  useEffect(() => {
    if (user && isSessionVerified && !restoring && dashboard) {
      navigate(dashboard.profile.onboardingCompleted ? '/dashboard' : '/onboarding', {
        replace: true,
      });
    }
  }, [user, isSessionVerified, restoring, dashboard, navigate]);

  const appearance = {
    elements: {
      rootBox: 'w-full',
      cardBox: 'w-full shadow-none',
      card: 'w-full bg-transparent shadow-none border-0 p-0',
      header: 'hidden',
      footer: 'bg-transparent',
      formButtonPrimary:
        'bg-gradient-to-r from-cyan-500 to-violet-500 hover:brightness-110 text-white font-bold border-0',
      formFieldInput:
        'bg-space-950 border border-slate-700 text-white placeholder-slate-500 focus:border-cyan-400',
      footerActionLink: 'text-cyan-300 hover:text-cyan-200',
      identityPreviewText: 'text-slate-200',
      formFieldLabel: 'text-slate-200',
    },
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
          Sign in with your email and password, or create your learner account with real email verification to track your skills and progress.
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

        <div className="flex justify-center">
          {activeTab === 'signup' ? (
            <SignUp
              routing="path"
              path="/signup"
              signInUrl="/login"
              fallbackRedirectUrl="/onboarding"
              appearance={appearance}
            />
          ) : (
            <SignIn
              routing="path"
              path="/login"
              signUpUrl="/signup"
              fallbackRedirectUrl="/dashboard"
              appearance={appearance}
            />
          )}
        </div>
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
      navigate(dashboard.profile.onboardingCompleted ? '/home' : '/onboarding', {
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
