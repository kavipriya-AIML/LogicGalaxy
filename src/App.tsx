import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PreferencesProvider } from './hooks/usePreferences';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { TutorProvider } from './contexts/TutorContext';
import { GlobalTutorLauncher } from './components/tutor/GlobalTutorLauncher';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage })));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const AnswerHistoryPage = lazy(() => import('./pages/AnswerHistoryPage').then((m) => ({ default: m.AnswerHistoryPage })));
const MySkillsPage = lazy(() => import('./pages/MySkillsPage').then((m) => ({ default: m.MySkillsPage })));
const SkillDetailPage = lazy(() => import('./pages/SkillDetailPage').then((m) => ({ default: m.SkillDetailPage })));
const AssessmentPage = lazy(() => import('./pages/AssessmentPage').then((m) => ({ default: m.AssessmentPage })));
const SkillLabsPage = lazy(() => import('./pages/SkillLabsPage').then((m) => ({ default: m.SkillLabsPage })));
const MissionsPage = lazy(() => import('./pages/MissionsPage').then((m) => ({ default: m.MissionsPage })));
const MissionDetailPage = lazy(() => import('./pages/MissionDetailPage').then((m) => ({ default: m.MissionDetailPage })));
const TimeMachinePage = lazy(() => import('./pages/TimeMachinePage').then((m) => ({ default: m.TimeMachinePage })));
const EvidencePage = lazy(() => import('./pages/EvidencePage').then((m) => ({ default: m.EvidencePage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const PublicReportPage = lazy(() => import('./pages/PublicReportPage').then((m) => ({ default: m.PublicReportPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const LiveTutorPage = lazy(() => import('./pages/LiveTutorPage').then((m) => ({ default: m.LiveTutorPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const InstallPage = lazy(() => import('./pages/InstallPage').then((m) => ({ default: m.InstallPage })));
const RobotLabPage = lazy(() => import('./pages/RobotLabPage').then((m) => ({ default: m.RobotLabPage })));
const BugDetectivePage = lazy(() => import('./pages/BugDetectivePage').then((m) => ({ default: m.BugDetectivePage })));
const WhatIfSimulatorPage = lazy(() => import('./pages/WhatIfSimulatorPage').then((m) => ({ default: m.WhatIfSimulatorPage })));
const BattleArenaPage = lazy(() => import('./pages/BattleArenaPage').then((m) => ({ default: m.BattleArenaPage })));
const LearningStudioPage = lazy(() => import('./pages/LearningStudioPage').then((m) => ({ default: m.LearningStudioPage })));
const ConceptMapPage = lazy(() => import('./pages/ConceptMapPage').then((m) => ({ default: m.ConceptMapPage })));
const TransferChallengesPage = lazy(() => import('./pages/TransferChallengesPage').then((m) => ({ default: m.TransferChallengesPage })));
const RecallChallengePage = lazy(() => import('./pages/RecallChallengePage').then((m) => ({ default: m.RecallChallengePage })));
const CrossSkillMissionsPage = lazy(() => import('./pages/CrossSkillMissionsPage').then((m) => ({ default: m.CrossSkillMissionsPage })));
const DecisionSimulationsPage = lazy(() => import('./pages/DecisionSimulationsPage').then((m) => ({ default: m.DecisionSimulationsPage })));
const ProgressReplayPage = lazy(() => import('./pages/ProgressReplayPage').then((m) => ({ default: m.ProgressReplayPage })));
const ChallengeGeneratorPage = lazy(() => import('./pages/ChallengeGeneratorPage').then((m) => ({ default: m.ChallengeGeneratorPage })));

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center text-sm text-cyan-200">
      Loading LogicGalaxy...
    </div>
  );
}

function RootEntry() {
  const { loading, user, isSessionVerified, dashboard, dashboardError } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="glass-panel rounded-2xl px-6 py-4 text-sm text-cyan-200">
          Verifying your LogicGalaxy session...
        </div>
      </div>
    );
  }
  if (!user || !isSessionVerified || dashboardError) {
    return <Navigate to="/login" replace />;
  }
  if (dashboard && !dashboard.profile.onboardingCompleted) {
    return <Navigate to="/onboarding" replace />;
  }
  return <Navigate to="/dashboard" replace />;
}

export function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <TutorProvider>
          <BrowserRouter>
            <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<RootEntry />} />
                  <Route path="/login/*" element={<LoginPage initialTab="signin" />} />
                  <Route path="/signup/*" element={<LoginPage initialTab="signup" />} />
                  <Route path="/verify-email" element={<VerifyEmailPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/install" element={<InstallPage />} />
                  <Route path="/report/:token" element={<PublicReportPage />} />

                  <Route
                    path="/home"
                    element={
                      <ProtectedRoute>
                        <HomePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/onboarding"
                    element={
                      <ProtectedRoute requireOnboarding={false}>
                        <OnboardingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/answer-history"
                    element={
                      <ProtectedRoute>
                        <AnswerHistoryPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-skills"
                    element={
                      <ProtectedRoute>
                        <MySkillsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/skills/:slug"
                    element={
                      <ProtectedRoute>
                        <SkillDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/labs"
                    element={
                      <ProtectedRoute>
                        <SkillLabsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/labs/:skill"
                    element={
                      <ProtectedRoute>
                        <SkillLabsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/time-machine"
                    element={
                      <ProtectedRoute>
                        <TimeMachinePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/robot-lab"
                    element={
                      <ProtectedRoute>
                        <RobotLabPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/robot-lab/:id"
                    element={
                      <ProtectedRoute>
                        <RobotLabPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bug-detective"
                    element={
                      <ProtectedRoute>
                        <BugDetectivePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/what-if"
                    element={
                      <ProtectedRoute>
                        <WhatIfSimulatorPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/battle"
                    element={
                      <ProtectedRoute>
                        <BattleArenaPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/assessment/:skill"
                    element={
                      <ProtectedRoute>
                        <AssessmentPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/missions"
                    element={
                      <ProtectedRoute>
                        <MissionsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/missions/:id"
                    element={
                      <ProtectedRoute>
                        <MissionDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/evidence"
                    element={
                      <ProtectedRoute>
                        <EvidencePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/reports"
                    element={
                      <ProtectedRoute>
                        <ReportsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/portfolio"
                    element={
                      <ProtectedRoute>
                        <ReportsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/learning-studio"
                    element={
                      <ProtectedRoute>
                        <LearningStudioPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/learning-studio/:skillSlug"
                    element={
                      <ProtectedRoute>
                        <LearningStudioPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/concept-map"
                    element={
                      <ProtectedRoute>
                        <ConceptMapPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/concept-map/:skillSlug"
                    element={
                      <ProtectedRoute>
                        <ConceptMapPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/transfer"
                    element={
                      <ProtectedRoute>
                        <TransferChallengesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/transfer/:skillSlug"
                    element={
                      <ProtectedRoute>
                        <TransferChallengesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/recall"
                    element={
                      <ProtectedRoute>
                        <RecallChallengePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/cross-skill-missions"
                    element={
                      <ProtectedRoute>
                        <CrossSkillMissionsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/simulations"
                    element={
                      <ProtectedRoute>
                        <DecisionSimulationsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/progress-replay"
                    element={
                      <ProtectedRoute>
                        <ProgressReplayPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/challenge-generator"
                    element={
                      <ProtectedRoute>
                        <ChallengeGeneratorPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <SettingsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/live-tutor"
                    element={
                      <ProtectedRoute>
                        <LiveTutorPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/live-tutor/:skill"
                    element={
                      <ProtectedRoute>
                        <LiveTutorPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute>
                        <AdminPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </main>
              <footer className="border-t border-slate-800/70 bg-space-950/90 py-5 text-center text-xs text-slate-500">
                LogicGalaxy · Explore. Code. Evolve. · Built with React, Three.js, Recharts &amp; Supabase
              </footer>
              <GlobalTutorLauncher />
            </div>
          </BrowserRouter>
        </TutorProvider>
      </AuthProvider>
    </PreferencesProvider>
  );
}

export default App;
