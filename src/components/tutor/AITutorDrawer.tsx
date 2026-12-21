import { useEffect, useRef } from 'react';
import type {
  PublicQuestion,
  TutorChatMessage,
  TutorLearnerContext,
  TutorPreferences,
} from '../../types';
import { LiveTutorClassroom } from './LiveTutorClassroom';

export interface AITutorDrawerProps {
  open: boolean;
  onClose: () => void;
  onMinimize?: () => void;
  skillSlug: string;
  skillName: string;
  question?: PublicQuestion | null;
  questionNumber?: number;
  totalQuestions?: number;
  mode?: 'initial' | 'adaptive' | 'practice' | 'mistakes' | 'general';
  isAnswered?: boolean;
  submittedAnswer?: string;
  availableExplanation?: string;
  isSandbox: boolean;
  reducedMotion?: boolean;
  lowGraphics?: boolean;
  onTutorUsed?: () => void;
  preferences?: TutorPreferences;
  onSavePreferences?: (prefs: TutorPreferences) => Promise<boolean>;
  messages?: TutorChatMessage[];
  onAppendMessage?: (msg: TutorChatMessage, skillSlug?: string) => void;
  onClearHistory?: () => Promise<void>;
  onNewConversation?: () => void;
  learnerContext?: TutorLearnerContext;
  pendingPrompt?: string | null;
  onConsumePendingPrompt?: () => void;
}

/**
 * Responsive Live 3D Classroom overlay replacing the legacy cartoon-avatar popup.
 * Shares the exact same LiveTutorClassroom component as /live-tutor, preserves the
 * underlying page and scroll position, and unmounts WebGL completely when closed.
 */
export function AITutorDrawer({
  open,
  onClose,
  onMinimize,
  skillSlug,
  skillName,
  question,
  questionNumber,
  totalQuestions,
  mode = 'practice',
  isAnswered = false,
  submittedAnswer,
  availableExplanation,
  isSandbox,
  reducedMotion,
  lowGraphics,
  onTutorUsed,
  preferences,
  onSavePreferences,
  messages,
  onAppendMessage,
  onClearHistory,
  onNewConversation,
  learnerContext,
  pendingPrompt,
  onConsumePendingPrompt,
}: AITutorDrawerProps) {
  const savedScrollYRef = useRef<number>(0);

  useEffect(() => {
    if (!open) return;

    savedScrollYRef.current = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      window.scrollTo(0, savedScrollYRef.current);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-0 backdrop-blur-sm md:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-tutor-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="h-full w-full overflow-y-auto border-cyan-500/35 bg-space-950/95 shadow-2xl md:h-[92vh] md:max-w-7xl md:rounded-3xl md:border">
        <LiveTutorClassroom
          variant="overlay"
          skillSlug={skillSlug}
          skillName={skillName}
          question={question}
          questionNumber={questionNumber}
          totalQuestions={totalQuestions}
          mode={mode}
          isAnswered={isAnswered}
          submittedAnswer={submittedAnswer}
          availableExplanation={availableExplanation}
          isSandbox={isSandbox}
          reducedMotion={reducedMotion}
          lowGraphics={lowGraphics}
          onTutorUsed={onTutorUsed}
          onClose={onClose}
          onMinimize={onMinimize}
          preferences={preferences}
          onSavePreferences={onSavePreferences}
          messages={messages}
          onAppendMessage={onAppendMessage}
          onClearHistory={onClearHistory}
          onNewConversation={onNewConversation}
          learnerContext={learnerContext}
          pendingPrompt={pendingPrompt}
          onConsumePendingPrompt={onConsumePendingPrompt}
        />
      </div>
    </div>
  );
}
