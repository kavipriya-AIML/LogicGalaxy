import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Volume2,
  VolumeX,
  Eye,
  Cpu,
  Menu,
  X,
  LogOut,
  Shield,
  Download,
} from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../hooks/useAuth';
import { usePreferences } from '../hooks/usePreferences';

export function Navbar() {
  const { user, isSessionVerified, dashboard, signOut } = useAuth();
  const { reducedMotion, lowGraphics, soundEnabled, setReducedMotion, setLowGraphics, setSoundEnabled } =
    usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isSignedIn = Boolean(user && isSessionVerified);
  const isAdmin = Boolean(isSignedIn && dashboard?.profile.isAdmin);

  const navLinks = isSignedIn
    ? [
        { to: '/dashboard', label: 'Dashboard' },
        { to: '/my-skills', label: 'My Skills' },
        { to: '/learning-studio', label: 'Studio' },
        { to: '/concept-map', label: 'Concept Map' },
        { to: '/transfer', label: 'Transfer' },
        { to: '/recall', label: 'Recall' },
        { to: '/cross-skill-missions', label: 'Cross-Skill' },
        { to: '/simulations', label: 'Simulations' },
        { to: '/live-tutor', label: 'Live Tutor' },
        { to: '/portfolio', label: 'Portfolio' },
        { to: '/settings', label: 'Settings' },
      ]
    : [{ to: '/install', label: 'PWA & Android' }];

  const handleLogout = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-space-950/85 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link to={isSignedIn ? '/dashboard' : '/login'} className="focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded-lg">
            <Logo />
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40'
                    : 'text-slate-300 hover:bg-space-800 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-violet-300 hover:bg-violet-500/15"
            >
              <Shield className="h-3.5 w-3.5" /> Admin
            </Link>
          )}
        </nav>

        {/* Accessibility & Mode Controls */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={() => setReducedMotion(!reducedMotion)}
            title="Toggle Reduced Motion"
            aria-pressed={reducedMotion}
            className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-xs transition ${
              reducedMotion
                ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                : 'border-slate-700/80 bg-space-900 text-slate-400 hover:text-white'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Motion: {reducedMotion ? 'Reduced' : 'Full'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLowGraphics(!lowGraphics)}
            title="Toggle Low Graphics Mode"
            aria-pressed={lowGraphics}
            className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-xs transition ${
              lowGraphics
                ? 'border-violet-400/60 bg-violet-500/15 text-violet-200'
                : 'border-slate-700/80 bg-space-900 text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>{lowGraphics ? 'Low GFX' : 'High GFX'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            title="Toggle Optional Sound Effects (off by default)"
            aria-pressed={soundEnabled}
            className={`rounded-lg border p-1.5 transition ${
              soundEnabled
                ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                : 'border-slate-700/80 bg-space-900 text-slate-400 hover:text-white'
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {isSignedIn ? (
            <div className="flex items-center gap-2">
              <Link
                to="/settings"
                className="max-w-[140px] truncate rounded-lg border border-slate-700/80 bg-space-900 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 hover:border-cyan-400/50"
                title={dashboard?.profile.displayName || user?.email || 'Account'}
              >
                {dashboard?.profile.displayName || user?.email || 'Learner'}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-space-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-rose-400/50 hover:text-rose-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              state={{ focusLogin: true, initialTab: 'signin' }}
              className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 px-3.5 py-1.5 text-sm font-semibold text-white shadow-lg hover:brightness-110"
            >
              <Sparkles className="h-4 w-4" />
              <span>Login</span>
            </Link>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="rounded-lg border border-slate-700 p-2 text-slate-200 lg:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-800 bg-space-950 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-space-800"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/install"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-space-800"
            >
              <Download className="h-4 w-4 text-cyan-400" /> Install App (PWA / Android)
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-violet-300 hover:bg-space-800"
              >
                Admin Content
              </Link>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800 pt-3">
            <button
              type="button"
              onClick={() => setReducedMotion(!reducedMotion)}
              className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300"
            >
              Motion: {reducedMotion ? 'Reduced' : 'Full'}
            </button>
            <button
              type="button"
              onClick={() => setLowGraphics(!lowGraphics)}
              className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300"
            >
              {lowGraphics ? 'Low GFX' : 'High GFX'}
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300"
            >
              Sound: {soundEnabled ? 'On' : 'Off'}
            </button>
          </div>
          <div className="mt-3">
            {isSignedIn ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-lg border border-rose-500/40 bg-rose-500/10 py-2 text-sm font-medium text-rose-200"
              >
                Sign Out
              </button>
            ) : (
              <Link
                to="/login"
                state={{ focusLogin: true, initialTab: 'signin' }}
                onClick={() => setMobileOpen(false)}
                className="block w-full rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 py-2 text-center text-sm font-semibold text-white"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
