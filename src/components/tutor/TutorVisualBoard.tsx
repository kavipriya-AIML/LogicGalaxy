import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { PublicQuestion, TutorVisualSpec } from '../../types';
import { QuestionVisualization } from '../assessment/QuestionVisualization';

interface TutorVisualBoardProps {
  question?: PublicQuestion | null;
  visualSpec?: TutorVisualSpec | null;
  conceptSummary?: string;
  commonMistakes?: string[];
  highlightSentence?: string;
  steps?: string[];
  activeStepIndex?: number;
  isAutoStepping?: boolean;
  onToggleAutoStep?: () => void;
  onRestartSteps?: () => void;
  onSelectStep?: (idx: number) => void;
  onNextStep?: () => void;
  onPrevStep?: () => void;
  onRepeat?: () => void;
  onExplainSimply?: () => void;
  onShowExample?: () => void;
  example?: string;
  practicePrompt?: string;
  caption?: string;
  isSpeaking: boolean;
  reducedMotion?: boolean;
}

export function TutorVisualBoard({
  question,
  visualSpec,
  conceptSummary,
  commonMistakes = [],
  highlightSentence,
  steps = [],
  activeStepIndex = 0,
  isAutoStepping = false,
  onToggleAutoStep,
  onRestartSteps,
  onSelectStep,
  onNextStep,
  onPrevStep,
  onRepeat,
  onExplainSimply,
  onShowExample,
  example,
  practicePrompt,
  caption,
  isSpeaking,
  reducedMotion = false,
}: TutorVisualBoardProps) {
  const safeIdx = Math.max(0, Math.min(Math.max(0, steps.length - 1), activeStepIndex));

  // Synthesize a read-only PublicQuestion wrapper when rendering a skill-specific lesson visualSpec
  const syntheticVisualQuestion: PublicQuestion | null =
    !question?.visualizationData && visualSpec
      ? {
          id: 'tutor-board-example',
          skillSlug: 'general',
          conceptSlug: 'example',
          difficulty: 'easy',
          isInitial: false,
          questionType: 'scenario_mcq',
          prompt: visualSpec.accessibleDescription,
          hints: ['', '', ''],
          visualizationType: visualSpec.type,
          visualizationData: visualSpec.data,
          accessibleDescription: visualSpec.accessibleDescription,
        }
      : null;

  const visualToRender =
    question?.visualizationType && question?.visualizationData
      ? question
      : syntheticVisualQuestion;

  return (
    <div className="space-y-3 rounded-2xl border border-cyan-500/30 bg-space-950/90 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Digital Teaching Board</span>
        </div>
        {isSpeaking ? (
          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
            Presenting Live
          </span>
        ) : (
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
            Step {steps.length > 0 ? `${safeIdx + 1}/${steps.length}` : 'Ready'}
          </span>
        )}
      </div>

      {conceptSummary && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-3 text-xs leading-relaxed text-cyan-50">
          <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
            Concept Summary
          </div>
          {conceptSummary}
        </div>
      )}

      {highlightSentence && (
        <div
          className={`rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-100 ${
            isSpeaking && !reducedMotion ? 'ring-1 ring-amber-400/50' : ''
          }`}
        >
          <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            Focus Clue
          </div>
          {highlightSentence}
        </div>
      )}

      {steps.length > 0 && (
        <div className="space-y-2">
          <ol className="space-y-1.5">
            {steps.map((s, i) => {
              const isActive = i === safeIdx;
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => onSelectStep?.(i)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition ${
                      isActive
                        ? 'border-cyan-400/70 bg-cyan-500/15 text-white shadow-sm'
                        : 'border-slate-800/80 bg-space-900/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        isActive ? 'bg-cyan-400 text-space-950' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{s}</span>
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Classroom step navigation & animation controls */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
            {onToggleAutoStep && (
              <button
                type="button"
                onClick={onToggleAutoStep}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-100 hover:bg-emerald-500/25"
              >
                {isAutoStepping ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{isAutoStepping ? 'Pause' : 'Play'}</span>
              </button>
            )}
            {onRestartSteps && (
              <button
                type="button"
                onClick={onRestartSteps}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-900 px-2.5 py-1 text-slate-200 hover:border-cyan-400"
              >
                <RotateCcw className="h-3 w-3" /> Restart
              </button>
            )}
            <button
              type="button"
              disabled={safeIdx <= 0}
              onClick={onPrevStep}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-900 px-2.5 py-1 font-semibold text-slate-200 hover:border-cyan-400 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Previous Step
            </button>
            <button
              type="button"
              disabled={safeIdx >= steps.length - 1}
              onClick={onNextStep}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/50 bg-cyan-500/15 px-2.5 py-1 font-semibold text-cyan-100 hover:bg-cyan-500/25 disabled:opacity-40"
            >
              Next Explanation Step <ChevronRight className="h-3.5 w-3.5" />
            </button>
            {onRepeat && (
              <button
                type="button"
                onClick={onRepeat}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-900 px-2.5 py-1 text-slate-300 hover:border-cyan-400"
              >
                <RotateCcw className="h-3 w-3" /> Repeat
              </button>
            )}
          </div>
        </div>
      )}

      {/* Quick classroom action buttons */}
      {(onExplainSimply || onShowExample) && (
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {onExplainSimply && (
            <button
              type="button"
              onClick={onExplainSimply}
              className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/10 px-2.5 py-1 font-semibold text-violet-200 hover:bg-violet-500/20"
            >
              <Lightbulb className="h-3 w-3" /> Explain More Simply
            </button>
          )}
          {onShowExample && (
            <button
              type="button"
              onClick={onShowExample}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              Show Another Example
            </button>
          )}
        </div>
      )}

      {example && (
        <div className="rounded-xl border border-violet-500/35 bg-violet-500/10 p-3 text-xs leading-relaxed text-violet-100">
          <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-300">
            Worked Example / Analogy
          </div>
          {example}
        </div>
      )}

      {commonMistakes.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-100">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            <AlertTriangle className="h-3 w-3" /> Common Mistakes to Watch For
          </div>
          <ul className="list-disc space-y-0.5 pl-4 text-[11px] leading-relaxed text-slate-200">
            {commonMistakes.map((m, idx) => (
              <li key={idx}>{m}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Real Python execution trace table (from executePython — NEVER fabricated) */}
      {visualSpec?.codeTrace && (
        <div className="space-y-2 rounded-xl border border-emerald-500/35 bg-black/50 p-3 text-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            Verified Python Execution Trace
          </div>
          <pre className="overflow-x-auto rounded-lg bg-space-950 p-2 font-mono text-[11px] text-cyan-100">
            {visualSpec.codeTrace.code}
          </pre>
          <div className="max-h-36 overflow-y-auto rounded-lg border border-slate-800">
            <table className="w-full text-left font-mono text-[10px]">
              <thead className="bg-space-900 text-slate-400">
                <tr>
                  <th className="px-2 py-1">Line</th>
                  <th className="px-2 py-1">Variables</th>
                  <th className="px-2 py-1">Output so far</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-200">
                {visualSpec.codeTrace.steps.map((st, idx) => (
                  <tr key={idx}>
                    <td className="px-2 py-1 text-cyan-300">{st.line}</td>
                    <td className="px-2 py-1">{JSON.stringify(st.variables)}</td>
                    <td className="px-2 py-1 text-emerald-300">
                      {st.output.length > 0 ? st.output[st.output.length - 1] : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Validated structured question/general visual diagram */}
      {visualToRender && !visualSpec?.codeTrace && (
        <div className="overflow-hidden rounded-xl border border-slate-800">
          <QuestionVisualization
            question={visualToRender}
            submitted={false}
            reducedMotion={reducedMotion}
          />
        </div>
      )}

      {practicePrompt && (
        <div className="rounded-xl border border-cyan-500/35 bg-cyan-500/10 p-3 text-xs text-cyan-100">
          <strong className="mr-1 text-[10px] uppercase tracking-wider text-cyan-300">
            Check Your Understanding:
          </strong>
          {practicePrompt}
        </div>
      )}

      {caption && (
        <div
          aria-live="polite"
          className="rounded-xl border border-slate-800 bg-black/50 px-3 py-2 text-[11px] leading-relaxed text-slate-200"
        >
          <span className="mr-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
            Captions:
          </span>
          {caption}
        </div>
      )}
    </div>
  );
}
