import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Filter, Lock, X } from 'lucide-react';
import type { SessionReviewItem } from '../../types';

interface QuestionNavigatorProps {
  totalTarget: number;
  reviewItems: SessionReviewItem[];
  hasCurrentUnanswered: boolean;
  activeIndex: number; // 0..reviewItems.length-1 = reviewing answered, === reviewItems.length = current unanswered
  incorrectOnly: boolean;
  onToggleIncorrectOnly: () => void;
  onSelectIndex: (index: number) => void;
}

export function QuestionNavigator({
  totalTarget,
  reviewItems,
  hasCurrentUnanswered,
  activeIndex,
  incorrectOnly,
  onToggleIncorrectOnly,
  onSelectIndex,
}: QuestionNavigatorProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const answeredCount = reviewItems.length;
  const incorrectCount = reviewItems.filter((item) => !item.isCorrect).length;
  const currentUnansweredIndex = reviewItems.length;
  const totalSlots = Math.max(totalTarget, answeredCount + (hasCurrentUnanswered ? 1 : 0));

  const slots = Array.from({ length: totalSlots }, (_, idx) => {
    const num = idx + 1;
    const item = idx < reviewItems.length ? reviewItems[idx] : null;
    const isCurrentUnanswered = hasCurrentUnanswered && idx === currentUnansweredIndex;
    const isSelected = idx === activeIndex;
    return { idx, num, item, isCurrentUnanswered, isSelected };
  }).filter((slot) => {
    if (!incorrectOnly) return true;
    if (slot.isCurrentUnanswered) return true;
    return Boolean(slot.item && !slot.item.isCorrect);
  });

  return (
    <div className="glass-panel rounded-2xl border border-slate-800/90 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="flex items-center gap-2 text-left text-xs font-bold text-slate-200 sm:cursor-default"
          aria-expanded={mobileOpen}
        >
          <span>Question Navigator</span>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
            {answeredCount}/{totalSlots} answered
          </span>
          <span className="inline-flex sm:hidden">
            {mobileOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </span>
        </button>

        <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded bg-emerald-500/25 text-emerald-300">
              <Check className="h-2.5 w-2.5" />
            </span>
            Correct
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded bg-rose-500/25 text-rose-300">
              <X className="h-2.5 w-2.5" />
            </span>
            Incorrect
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-cyan-400" />
            Current
          </span>
          <span className="hidden items-center gap-1 md:inline-flex">
            <Lock className="h-2.5 w-2.5 text-slate-500" />
            Upcoming
          </span>
          {incorrectCount > 0 && (
            <button
              type="button"
              onClick={onToggleIncorrectOnly}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition ${
                incorrectOnly
                  ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                  : 'border-slate-700 bg-space-950 text-slate-300 hover:border-rose-400/60'
              }`}
            >
              <Filter className="h-2.5 w-2.5" />
              {incorrectOnly ? `Showing Incorrect (${incorrectCount})` : `Incorrect Only (${incorrectCount})`}
            </button>
          )}
        </div>
      </div>

      <div
        className={`mt-3 grid grid-cols-5 gap-1.5 sm:grid-cols-10 ${mobileOpen ? 'grid' : 'hidden sm:grid'}`}
        role="navigation"
        aria-label="Practice question navigator"
      >
        {slots.map(({ idx, num, item, isCurrentUnanswered, isSelected }) => {
          const isUnlocked = Boolean(item || isCurrentUnanswered);
          let style =
            'border-slate-800 bg-space-950/60 text-slate-600 cursor-not-allowed';
          let statusLabel = `Question ${num} (locked until selected)`;

          if (item?.isCorrect) {
            style =
              'border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:border-emerald-400 hover:bg-emerald-500/25';
            statusLabel = `Review Question ${num} (correct)`;
          } else if (item && !item.isCorrect) {
            style =
              'border-rose-500/40 bg-rose-500/15 text-rose-200 hover:border-rose-400 hover:bg-rose-500/25';
            statusLabel = `Review Question ${num} (incorrect)`;
          } else if (isCurrentUnanswered) {
            style =
              'border-cyan-400/70 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30';
            statusLabel = `Current unanswered Question ${num}`;
          }

          if (isSelected) {
            style += ' ring-2 ring-cyan-300 ring-offset-1 ring-offset-space-950';
          }

          return (
            <button
              key={num}
              type="button"
              disabled={!isUnlocked}
              onClick={() => isUnlocked && onSelectIndex(idx)}
              aria-label={statusLabel}
              aria-current={isSelected ? 'step' : undefined}
              className={`flex h-8 items-center justify-center gap-0.5 rounded-lg border text-[11px] font-bold transition ${style}`}
            >
              <span>{num}</span>
              {item?.isCorrect && <Check className="h-2.5 w-2.5 text-emerald-300" aria-hidden="true" />}
              {item && !item.isCorrect && <X className="h-2.5 w-2.5 text-rose-300" aria-hidden="true" />}
              {isCurrentUnanswered && (
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
