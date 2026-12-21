import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth as useClerkAuth, useSignIn } from '@clerk/react';
import { AlertCircle, ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { isClerkConfigured } from '../hooks/useAuth';
import { Logo } from '../components/Logo';

function ClerkForgotPasswordView() {
  const { signIn, errors, fetchStatus } = useSignIn();
  const { signOut } = useClerkAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'email' | 'code' | 'password'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const busy = fetchStatus === 'fetching';

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) return;
    try {
      const createRes = await signIn.create({ identifier: trimmed });
      if (createRes.error) {
        setNotice(
          `If an account exists for ${trimmed}, a 6-digit password reset code will be sent.`
        );
        setStep('code');
        return;
      }
      const sendRes = await signIn.resetPasswordEmailCode.sendCode();
      if (sendRes.error) {
        setError(sendRes.error.message || 'Could not send reset code. Please check your email and try again.');
        return;
      }
      setNotice(`We sent a 6-digit recovery code to ${trimmed}.`);
      setStep('code');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start password recovery.');
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!code.trim()) return;
    try {
      const res = await signIn.resetPasswordEmailCode.verifyCode({ code: code.trim() });
      if (res.error) {
        setError(res.error.message || 'Invalid or expired recovery code. Please try again.');
        return;
      }
      setStep('password');
      setNotice('Code verified! Enter your new password below.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    }
  };

  const handleSubmitPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      const res = await signIn.resetPasswordEmailCode.submitPassword({ password: newPassword });
      if (res.error) {
        setError(res.error.message || 'Could not update password. Choose a stronger password and retry.');
        return;
      }
      // Return cleanly to Sign In so the learner verifies their new password (old password stops working immediately).
      await signOut().catch(() => undefined);
      navigate('/login', {
        replace: true,
        state: {
          focusLogin: true,
          notice: 'Password updated successfully! Sign in with your new password — all saved progress is preserved.',
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save new password.');
    }
  };

  const clerkErrMsg = errors?.global?.[0]?.message;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-4 py-10">
      <div className="glass-panel w-full space-y-5 rounded-3xl p-6 sm:p-8">
        <div className="text-center">
          <div className="mb-3 flex justify-center">
            <Logo />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Reset Password</h1>
          <p className="mt-1 text-xs text-slate-300">
            {step === 'email' && 'Enter your registered email to receive a secure 6-digit recovery code.'}
            {step === 'code' && 'Enter the 6-digit code sent to your email.'}
            {step === 'password' && 'Set a new password (8+ characters). Your progress stays intact.'}
          </p>
        </div>

        {(error || clerkErrMsg) && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{error || clerkErrMsg}</span>
          </div>
        )}

        {notice && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-100">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>{notice}</span>
          </div>
        )}

        {step === 'email' && (
          <form onSubmit={handleSendCode} className="space-y-4">
            <div>
              <label htmlFor="clerk-forgot-email" className="block text-xs font-semibold text-slate-200">
                Registered email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="clerk-forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="learner@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {busy ? 'Sending recovery code...' : 'Send Recovery Code'}
            </button>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label htmlFor="clerk-reset-code" className="block text-xs font-semibold text-slate-200">
                6-digit recovery code
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="clerk-reset-code"
                  type="text"
                  inputMode="numeric"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.trim())}
                  placeholder="123456"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 font-mono text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {busy ? 'Verifying...' : 'Verify Recovery Code'}
            </button>
            <button
              type="button"
              onClick={() => void signIn.resetPasswordEmailCode.sendCode().catch(() => undefined)}
              className="w-full text-center text-xs text-cyan-300 hover:text-cyan-200"
            >
              Resend code
            </button>
          </form>
        )}

        {step === 'password' && (
          <form onSubmit={handleSubmitPassword} className="space-y-4">
            <div>
              <label htmlFor="clerk-new-pw" className="block text-xs font-semibold text-slate-200">
                New password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="clerk-new-pw"
                  type={showPw ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-10 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-3 text-slate-400 hover:text-white"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="clerk-confirm-pw" className="block text-xs font-semibold text-slate-200">
                Confirm new password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="clerk-confirm-pw"
                  type={showPw ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {busy ? 'Saving password...' : 'Save New Password'}
            </button>
          </form>
        )}

        <div className="text-center">
          <Link to="/login" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-200">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

function SupabaseForgotPasswordView() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      if (!supabase) {
        throw new Error('Email service is not configured yet. Please contact the administrator.');
      }
      await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
      setSubmitted(true);
    } catch (err) {
      if (err instanceof Error && err.message.includes('not configured')) {
        setError(err.message);
      } else {
        setSubmitted(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-4 py-10">
      <div className="glass-panel w-full space-y-5 rounded-3xl p-6 sm:p-8">
        <div className="text-center">
          <div className="mb-3 flex justify-center">
            <Logo />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Forgot Password</h1>
          <p className="mt-1 text-xs text-slate-300">
            Enter your email to receive secure password recovery instructions.
          </p>
        </div>

        {submitted ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-100">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              <span>
                If an account exists for <strong>{email}</strong>, a 6-digit password recovery code
                has been sent. Enter the code below to set a new password.
              </span>
            </div>
            <Link
              to="/reset-password"
              state={{ email: email.trim().toLowerCase() }}
              className="block w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-2.5 text-center text-sm font-bold text-white"
            >
              Enter Recovery Code
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-100">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="forgot-email" className="block text-xs font-semibold text-slate-200">
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="learner@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {loading ? 'Sending instructions...' : 'Send Recovery Email'}
            </button>
          </form>
        )}

        <div className="text-center">
          <Link to="/login" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-200">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  return isClerkConfigured ? <ClerkForgotPasswordView /> : <SupabaseForgotPasswordView />;
}
