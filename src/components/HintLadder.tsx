import { Lightbulb } from 'lucide-react';

interface HintLadderProps {
  hints: [string, string, string];
  hintsUsed: number;
  onUnlockHint: (nextLevel: number) => void;
}

const LABELS = [
  'Level 1 · Small Conceptual Clue',
  'Level 2 · Detailed Guidance',
  'Level 3 · Structured Approach',
];

export function HintLadder({ hints, hintsUsed, onUnlockHint }: HintLadderProps) {
  return (
    <div className="rounded-xl border border-slate-700/70 bg-space-900/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-amber-300" />
          <h3 className="text-sm font-semibold text-white">Hint Ladder (Optional)</h3>
        </div>
        <span className="text-xs text-slate-400">{hintsUsed} / 3 used</span>
      </div>

      <div className="mt-3 space-y-2">
        {hints.map((hint, idx) => {
          const level = idx + 1;
          const unlocked = hintsUsed >= level;
          const canUnlock = level === hintsUsed + 1;

          return (
            <div
              key={level}
              className={`rounded-lg border p-2.5 text-xs ${
                unlocked
                  ? 'border-amber-400/40 bg-amber-500/10 text-amber-100'
                  : 'border-slate-800 bg-space-950/60 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-amber-200">{LABELS[idx]}</span>
                {!unlocked && (
                  <button
                    type="button"
                    disabled={!canUnlock}
                    onClick={() => onUnlockHint(level)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                      canUnlock
                        ? 'bg-amber-500/20 text-amber-200 hover:bg-amber-500/30'
                        : 'cursor-not-allowed bg-slate-800 text-slate-500'
                    }`}
                  >
                    {canUnlock ? `Reveal Level ${level}` : `Unlock Level ${level - 1} first`}
                  </button>
                )}
              </div>
              {unlocked && <p className="mt-1.5 whitespace-pre-wrap leading-relaxed">{hint}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
