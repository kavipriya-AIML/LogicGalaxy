import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({
  children,
  requireOnboarding = true,
}: {
  children: React.ReactNode;
  requireOnboarding?: boolean;
}) {
  const { loading, user, isSessionVerified, dashboard, dashboardError } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="glass-panel rounded-2xl px-6 py-4 text-sm text-cyan-200">
          Verifying your LogicGalaxy session...
        </div>
      </div>
    );
  }

  if (!user || !isSessionVerified) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (dashboardError) {
    return <Navigate to="/login" replace />;
  }

  if (
    requireOnboarding &&
    dashboard &&
    !dashboard.profile.onboardingCompleted &&
    location.pathname !== '/onboarding'
  ) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}
