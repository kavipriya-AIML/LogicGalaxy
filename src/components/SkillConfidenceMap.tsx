import { Scale } from 'lucide-react';
import type { AssessmentAnswerRecord, UserSkill } from '../types';

interface SkillConfidenceMapProps {
  userSkills: UserSkill[];
  answers: AssessmentAnswerRecord[];
  onRateConfidence: (skillSlug: string, skillName: string, rating: number) => void;
}

export function SkillConfidenceMap({
  userSkills,
  answers,
  onRateConfidence,
}: SkillConfidenceMapProps) {
  const supported = [
    { slug: 'python', name: 'Python' },
    { slug: 'sql', name: 'SQL' },
  ];

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-1 flex items-center gap-2">
        <Scale className="h-5 w-5 text-violet-300" />
        <h3 className="text-lg font-bold text-white">Skill Confidence Map</h3>
      </div>
      <p className="mb-4 text-xs text-slate-400">
        Optional self-reported confidence (1–5) compared against your actual assessment accuracy. Confidence is self-reported and never counts as proof of ability.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {supported.map((sk) => {
          const us = userSkills.find((u) => u.skillSlug === sk.slug);
          const skAnswers = answers.filter((a) => a.skillSlug === sk.slug);
          const accuracy =
            skAnswers.length > 0
              ? Math.round((skAnswers.filter((a) => a.isCorrect).length / skAnswers.length) * 100)
              : null;
          const confidence = us?.confidenceRating ?? 0;

          let guidance = 'Rate your confidence and complete an assessment to compare perception vs. evidence.';
          if (confidence > 0 && accuracy !== null) {
            const confPct = confidence * 20;
            if (confPct - accuracy >= 25) {
              guidance =
                'Your confidence is higher than your recent score — targeted practice missions can help close the gap.';
            } else if (accuracy - confPct >= 25) {
              guidance =
                'Your actual results are stronger than your confidence! Keep building missions to trust your skills.';
            } else {
              guidance = 'Your self-reported confidence aligns well with your measured assessment evidence.';
            }
          }

          return (
            <div key={sk.slug} className="rounded-xl border border-slate-700/70 bg-space-950/75 p-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{sk.name}</span>
                <span className="text-xs text-cyan-300">
                  Measured accuracy: {accuracy !== null ? `${accuracy}%` : 'No answers yet'}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-1.5">
                <span className="mr-2 text-xs text-slate-400">Self-reported:</span>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => onRateConfidence(sk.slug, sk.name, n)}
                    className={`h-7 w-7 rounded-lg text-xs font-bold transition ${
                      confidence === n
                        ? 'bg-violet-500 text-white'
                        : 'border border-slate-700 bg-space-900 text-slate-300 hover:border-violet-400'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-300">{guidance}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
