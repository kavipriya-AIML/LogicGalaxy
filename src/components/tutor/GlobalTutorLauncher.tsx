import { Bot, MessageSquare } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { usePreferences } from '../../hooks/usePreferences';
import { useTutor } from '../../contexts/TutorContext';
import { AITutorDrawer } from './AITutorDrawer';

const HIDDEN_PREFIXES = [
  '/login',
  '/signup',
  '/verify-email',
  '/forgot-password',
  '/reset-password',
  '/report/',
  '/live-tutor',
];

/**
 * Renders the single global floating [Ask AI Tutor] button and unified Live 3D Classroom overlay
 * across all authenticated learning pages (hidden on /live-tutor to avoid duplication).
 */
export function GlobalTutorLauncher() {
  const { pathname } = useLocation();
  const { user, isSessionVerified, isSandboxMode } = useAuth();
  const { reducedMotion, lowGraphics } = usePreferences();
  const tutor = useTutor();

  if (!user || !isSessionVerified) return null;
  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return null;

  return (
    <>
      {!tutor.open && (
        <button
          type="button"
          onClick={() => tutor.openTutor()}
          aria-label="Ask AI Tutor"
          className="glow-cyan fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-3 text-xs font-bold text-white shadow-2xl transition hover:brightness-110 sm:px-5 sm:text-sm"
        >
          {tutor.minimized ? <MessageSquare className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
          <span>{tutor.minimized ? 'Resume AI Tutor' : 'Ask AI Tutor'}</span>
        </button>
      )}

      <AITutorDrawer
        open={tutor.open}
        onClose={tutor.closeTutor}
        onMinimize={tutor.minimizeTutor}
        skillSlug={tutor.activeContext.skillSlug}
        skillName={tutor.activeContext.skillName}
        question={tutor.activeContext.question}
        questionNumber={tutor.activeContext.questionNumber}
        totalQuestions={tutor.activeContext.totalQuestions}
        mode={tutor.activeContext.mode}
        isAnswered={tutor.activeContext.isAnswered}
        submittedAnswer={tutor.activeContext.submittedAnswer}
        availableExplanation={tutor.activeContext.availableExplanation}
        isSandbox={isSandboxMode}
        reducedMotion={reducedMotion}
        lowGraphics={lowGraphics}
        onTutorUsed={tutor.activeContext.onTutorUsed}
        preferences={tutor.preferences}
        onSavePreferences={tutor.updatePreferences}
        messages={tutor.messages}
        onAppendMessage={tutor.appendMessage}
        onClearHistory={tutor.clearHistory}
        onNewConversation={tutor.startNewConversation}
        learnerContext={tutor.learnerContext}
        pendingPrompt={tutor.pendingPrompt}
        onConsumePendingPrompt={tutor.consumePendingPrompt}
      />
    </>
  );
}
