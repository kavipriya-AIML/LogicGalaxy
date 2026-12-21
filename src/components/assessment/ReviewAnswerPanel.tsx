import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Lock,
  XCircle,
} from 'lucide-react';
import type { SessionReviewItem } from '../../types';
import { MistakeDetectiveCard } from '../MistakeDetectiveCard';

function formatDisplayAnswer(raw: string, questionType: string): string {
  if (!raw) return '—';
  if (questionType === 'ordering' || questionType === 'multi_select') {
    const parts = raw.split('||').map((s) => s.trim()).filter(Boolean);
    return questionType === 'ordering' ? parts.join(' → ') : parts.join(', ');
  }
  return raw;
}

export function ReviewAnswerPanel({ item }: { item: SessionReviewItem }) {
  const [expanded, setExpanded] = useState(true);
  const yourDisplay = formatDisplayAnswer(item.submittedAnswer, item.question.questionType);
  const correctDisplay = formatDisplayAnswer(item.correctOption, item.question.questionType);
  const submittedTime = (() => {
    try {
      return new Date(item.submittedAt).toLocaleString();
    } catch {
      return item.submittedAt;
    }
  })();

  return (
    <div className="space-y-3">
      {/* Result Comparison Card */}
      <div
        className={`rounded-2xl border p-4 text-sm ${
          item.isCorrect
            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
            : 'border-rose-500/40 bg-rose-500/10 text-rose-100'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold">
            {item.isCorrect ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-300" />
            ) : (
              <XCircle className="h-5 w-5 text-rose-300" />
            )}
            <span>
              Result: {item.isCorrect ? 'Correct' : 'Incorrect'}
              {typeof item.scorePct === 'number' ? ` · ${item.scorePct}%` : ''}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/30 px-2.5 py-0.5 text-[10px] font-semibold text-slate-200">
            <Lock className="h-2.5 w-2.5" /> Read-only · Submitted {submittedTime}
          </span>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl bg-black/25 p-3 text-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Your Submitted Answer
            </div>
            <div className={`mt-1 font-semibold ${item.isCorrect ? 'text-emerald-200' : 'text-rose-200'}`}>
              {yourDisplay}
            </div>
          </div>
          <div className="rounded-xl bg-black/25 p-3 text-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Correct Answer / Target
            </div>
            <div className="mt-1 font-semibold text-emerald-200">{correctDisplay || '—'}</div>
          </div>
        </div>
      </div>

      {/* Expandable Explanation & Step-by-Step Reasoning */}
      <div className="rounded-2xl border border-slate-800 bg-space-950/70 p-4">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex w-full items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-cyan-300"
        >
          <span>Explanation & Step-by-Step Reasoning</span>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {expanded && (
          <div className="mt-3 space-y-3 text-xs leading-relaxed text-slate-200">
            <p>{item.explanation}</p>

            {item.reasoningSteps && item.reasoningSteps.length > 0 && (
              <ol className="list-decimal space-y-1.5 rounded-xl bg-space-900/70 p-3 pl-6 text-slate-200">
                {item.reasoningSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            )}

            {item.rubricBreakdown && item.rubricBreakdown.length > 0 && (
              <div className="space-y-1 rounded-xl bg-black/25 p-3">
                <div className="font-semibold text-violet-200">Rubric Signals Checked:</div>
                {item.rubricBreakdown.map((r) => (
                  <div key={r.label} className="flex items-center justify-between gap-2">
                    <span>
                      {r.matched ? '✓' : '○'} {r.label}
                    </span>
                    <span className={r.matched ? 'text-emerald-300' : 'text-amber-300'}>
                      {r.matched ? 'Detected' : 'Missing'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {item.uncertaintyNote && (
              <p className="text-[11px] italic text-amber-200/90">{item.uncertaintyNote}</p>
            )}
          </div>
        )}
      </div>

      {/* Mistake Detective (when incorrect) */}
      {!item.isCorrect && item.mistakeAnalysis && (
        <MistakeDetectiveCard analysis={item.mistakeAnalysis} />
      )}

      {/* Learning Tip */}
      <div className="flex items-start gap-2.5 rounded-xl border border-violet-500/35 bg-violet-500/10 p-3 text-xs text-violet-100">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <div>
          <strong className="text-violet-200">
            Learning Tip ({item.question.conceptSlug.replace(/-/g, ' ')}):
          </strong>{' '}
          {item.learningTip}
        </div>
      </div>
    </div>
  );
}
