import { useState } from 'react';
import { FlaskConical, Play } from 'lucide-react';
import type { PublicMission } from '../types';

interface WhatIfLabProps {
  mission: PublicMission;
  standardPassed: boolean;
  whatIfPassed: boolean;
  submitting: boolean;
  onSubmitWhatIf: (prediction: string) => void;
}

export function WhatIfLab({
  mission,
  standardPassed,
  whatIfPassed,
  submitting,
  onSubmitWhatIf,
}: WhatIfLabProps) {
  const challenge = mission.whatIf;
  const [prediction, setPrediction] = useState(challenge?.predictionOptions[0] ?? '');

  if (!challenge) return null;

  return (
    <div
      className={`rounded-2xl border p-5 transition ${
        standardPassed
          ? 'border-violet-500/50 bg-violet-950/20'
          : 'border-slate-800 bg-space-900/40 opacity-75'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-violet-300" />
          <h3 className="text-base font-bold text-white">What If Lab · {challenge.title}</h3>
        </div>
        {whatIfPassed && (
          <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
            Edge Case Mastered
          </span>
        )}
      </div>

      {!standardPassed ? (
        <p className="mt-2 text-xs text-slate-400">
          Pass the standard mission first to unlock the What If Lab changed condition and record edge-case evidence.
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          <div className="rounded-xl border border-violet-500/30 bg-space-950/75 p-3 text-xs text-slate-200">
            <strong className="text-violet-300">Changed condition:</strong> {challenge.changedCondition}
            <p className="mt-1 text-slate-300">{challenge.prompt}</p>
          </div>

          <div>
            <div className="mb-1.5 text-xs font-semibold text-slate-200">
              1. Predict what happens to the original solution:
            </div>
            <div className="space-y-1.5">
              {challenge.predictionOptions.map((opt) => (
                <label
                  key={opt}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs transition ${
                    prediction === opt
                      ? 'border-violet-400 bg-violet-500/20 text-white'
                      : 'border-slate-800 bg-space-950/60 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="whatif-pred"
                    checked={prediction === opt}
                    onChange={() => setPrediction(opt)}
                    className="accent-violet-400"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-400">
              2. Update your code in the editor above, then verify against the What-If test suite.
            </span>
            <button
              type="button"
              disabled={submitting || !prediction}
              onClick={() => onSubmitWhatIf(prediction)}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 px-4 py-2 text-xs font-semibold text-white shadow hover:brightness-110 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{submitting ? 'Verifying...' : 'Submit What-If Solution'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
