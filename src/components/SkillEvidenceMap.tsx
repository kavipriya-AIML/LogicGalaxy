import { useState } from 'react';
import { CheckCircle2, AlertTriangle, HelpCircle, ChevronRight, X } from 'lucide-react';
import { CONCEPTS_DATA } from '../data/conceptsData';
import type { AssessmentAnswerRecord, ConceptStatus, MissionAttempt } from '../types';

interface SkillEvidenceMapProps {
  skillSlug: string;
  answers: AssessmentAnswerRecord[];
  attempts: MissionAttempt[];
}

export function SkillEvidenceMap({ skillSlug, answers, attempts }: SkillEvidenceMapProps) {
  const [selectedConceptSlug, setSelectedConceptSlug] = useState<string | null>(null);
  const concepts = CONCEPTS_DATA.filter((c) => c.skillSlug === skillSlug);

  const getConceptSummary = (slug: string) => {
    const cAnswers = answers.filter((a) => a.skillSlug === skillSlug && a.conceptSlug === slug);
    const cAttempts = attempts.filter((m) => m.skillSlug === skillSlug && m.conceptSlug === slug);
    const total = cAnswers.length + cAttempts.length;
    const passed = cAnswers.filter((a) => a.isCorrect).length + cAttempts.filter((m) => m.passed).length;

    let status: ConceptStatus = 'More Evidence Needed';
    if (total > 0) {
      status = passed > 0 && passed / total >= 0.6 ? 'Demonstrated' : 'Needs Practice';
    }
    return { status, total, passed, cAnswers, cAttempts };
  };

  const selectedConcept = concepts.find((c) => c.slug === selectedConceptSlug) ?? null;
  const selectedData = selectedConcept ? getConceptSummary(selectedConcept.slug) : null;

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-bold text-white uppercase tracking-wide">{skillSlug} Skill Evidence Map</h3>
        <span className="text-xs text-slate-400">Click any concept to inspect real attempts</span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {concepts.map((c) => {
          const { status, total, passed } = getConceptSummary(c.slug);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedConceptSlug(c.slug)}
              className="flex items-center justify-between rounded-xl border border-slate-700/70 bg-space-950/75 p-3 text-left transition hover:border-cyan-400/50"
            >
              <div>
                <div className="text-sm font-semibold text-white">{c.name}</div>
                <div className="mt-1 flex items-center gap-1.5 text-xs">
                  {status === 'Demonstrated' && (
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Demonstrated
                    </span>
                  )}
                  {status === 'Needs Practice' && (
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <AlertTriangle className="h-3.5 w-3.5" /> Needs Practice
                    </span>
                  )}
                  {status === 'More Evidence Needed' && (
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <HelpCircle className="h-3.5 w-3.5" /> More Evidence Needed
                    </span>
                  )}
                  <span className="text-slate-500">· {passed}/{total}</span>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-500" />
            </button>
          );
        })}
      </div>

      {selectedConcept && selectedData && (
        <div className="mt-4 rounded-xl border border-cyan-500/40 bg-space-950/90 p-4">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-bold text-cyan-200">{selectedConcept.name} — Supporting Evidence</h4>
              <p className="text-xs text-slate-400">{selectedConcept.description}</p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedConceptSlug(null)}
              className="rounded p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {selectedData.total === 0 ? (
            <p className="mt-3 text-xs text-slate-400">
              No assessment answers or mission attempts recorded for this concept yet.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {selectedData.cAnswers.map((a) => (
                <div key={a.id} className="rounded-lg border border-slate-800 bg-space-900/70 px-3 py-2 text-xs">
                  <span className={a.isCorrect ? 'font-semibold text-emerald-300' : 'font-semibold text-rose-300'}>
                    {a.isCorrect ? 'Correct' : 'Incorrect'}
                  </span>{' '}
                  · Assessment ({a.difficulty}) · Answer: <code className="text-slate-200">{a.submittedAnswer}</code>
                </div>
              ))}
              {selectedData.cAttempts.map((m) => (
                <div key={m.id} className="rounded-lg border border-slate-800 bg-space-900/70 px-3 py-2 text-xs">
                  <span className={m.passed ? 'font-semibold text-emerald-300' : 'font-semibold text-rose-300'}>
                    {m.passed ? 'Passed' : 'Failed'}
                  </span>{' '}
                  · Mission {m.missionId} {m.isWhatIf ? '(What If Lab)' : ''} ·{' '}
                  <span className="text-slate-400">{new Date(m.createdAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
