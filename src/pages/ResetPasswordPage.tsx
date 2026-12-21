import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';
import { supabase } from '../services/supabaseClient';
import { Logo } from '../components/Logo';

export function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initEmail = ((location.state ?? {}) as { email?: string }).email ?? '';

  const [email, setEmail] = useState(initEmail);
  const [recoveryCode, setRecoveryCode] = useState('');
  const [tokenVerified, setTokenVerified] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setTokenVerified(true);
      }
    });
    // Also check if URL hash already established a recovery session
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session && window.location.hash.includes('type=recovery')) {
        setTokenVerified(true);
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const handleVerifyToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setError('Email service is not configured yet. Please contact the administrator.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { error: verifyErr } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: recoveryCode.trim(),
        type: 'recovery',
      });
      if (verifyErr) {
        throw new Error('Invalid or expired recovery code. Request a new recovery email.');
      }
      setTokenVerified(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recovery verification failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/\d/.test(newPassword)
    ) {
      setError('Password must be 8+ characters with uppercase, lowercase, and a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!supabase) {
      setError('Email service is not configured yet. Please contact the administrator.');
      return;
    }

    setLoading(true);
    try {
      const { error: updErr } = await supabase.auth.updateUser({ password: newPassword });
      if (updErr) throw updErr;
      // Always sign out after password reset so recovery cannot bypass per-login email verification
      await supabase.auth.signOut().catch(() => undefined);
      navigate('/login', {
        replace: true,
        state: {
          focusLogin: true,
          notice: 'Password updated successfully. Please sign in with your new password.',
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update password.');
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
          <h1 className="text-2xl font-extrabold text-white">Reset Password</h1>
          <p className="mt-1 text-xs text-slate-300">
            {tokenVerified
              ? 'Choose a strong new password for your account.'
              : 'Verify your recovery code from the email we sent.'}
          </p>
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{error}</span>
          </div>
        )}

        {!tokenVerified ? (
          <form onSubmit={handleVerifyToken} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-xs font-semibold text-slate-200">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="reset-code" className="block text-xs font-semibold text-slate-200">
                Recovery code
              </label>
              <div className="relative mt-1">
                <KeyRound className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="reset-code"
                  type="text"
                  required
                  value={recoveryCode}
                  onChange={(e) => setRecoveryCode(e.target.value.trim())}
                  placeholder="Enter recovery token"
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-3 font-mono text-sm text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {loading ? 'Verifying...' : 'Verify Recovery Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSavePassword} className="space-y-4">
            <div>
              <label htmlFor="new-pw" className="block text-xs font-semibold text-slate-200">
                New password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="new-pw"
                  type={showNew ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-space-950 py-2.5 pl-10 pr-10 text-sm text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label={showNew ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="confirm-new-pw" className="block text-xs font-semibold text-slate-200">
                Confirm new password
              </label>
              <input
                id="confirm-new-pw"
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-space-950 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white disabled:opacity-60"
            >
              {loading ? 'Saving...' : 'Save Password'}
            </button>
          </form>
        )}

        <div className="text-center">
          <Link to="/login" className="text-xs text-slate-400 hover:text-cyan-200">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
