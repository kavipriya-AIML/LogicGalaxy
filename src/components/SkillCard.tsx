import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Clock, Send } from 'lucide-react';
import { formatRelativeWorkedDate, formatStudyDuration } from '@shared/learningMetrics';
import { AnimatedProgressRing } from './ui/MicroAnimations';
import type { SkillItem, SkillLevel } from '../types';

export type SkillCardStatus = 'not_started' | 'in_progress' | 'paused' | 'completed';

interface SkillCardProps {
  skill: SkillItem;
  estimatedLevel: SkillLevel;
  estimatedProficiencyPct: number | null;
  accuracyPct: number | null;
  diagnosticCompleted: boolean;
  totalAnswered?: number;
  practiceUniqueAnswered: number;
  practiceBankTotal: number;
  totalStudySeconds: number;
  lastWorkedAt?: string | null;
  sessionStatus?: SkillCardStatus;
  mistakeCount: number;
  labRoute?: string | null;
  reducedMotion?: boolean;
  onAskTutor?: () => void;
  onEvidenceDetails?: () => void;
  onRequestReview?: () => void;
  reviewRequested?: boolean;
}

const STATUS_BADGE: Record<SkillCardStatus, { label: string; cls: string }> = {
  not_started: {
    label: 'Not Started',
    cls: 'border-slate-700 bg-space-950 text-slate-400',
  },
  in_progress: {
    label: 'In Progress',
    cls: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-200',
  },
  paused: {
    label: 'Paused',
    cls: 'border-amber-500/40 bg-amber-500/15 text-amber-200',
  },
  completed: {
    label: 'Completed',
    cls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200',
  },
};

export function SkillCard({
  skill,
  estimatedLevel,
  estimatedProficiencyPct,
  accuracyPct,
  diagnosticCompleted,
  totalAnswered = 0,
  practiceUniqueAnswered,
  practiceBankTotal,
  totalStudySeconds,
  lastWorkedAt = null,
  sessionStatus,
  mistakeCount,
  labRoute,
  reducedMotion = false,
  onAskTutor,
  onEvidenceDetails,
  onRequestReview,
  reviewRequested,
}: SkillCardProps) {
  const detailsUrl = `/skills/${skill.slug}`;
  const hasStarted = totalAnswered > 0 || practiceUniqueAnswered > 0 || diagnosticCompleted;
  const allPracticeCompleted =
    practiceBankTotal > 0 && practiceUniqueAnswered >= practiceBankTotal;
  const derivedStatus: SkillCardStatus =
    sessionStatus ??
    (allPracticeCompleted
      ? 'completed'
      : hasStarted
      ? 'in_progress'
      : 'not_started');

  const primaryMode = diagnosticCompleted ? 'practice' : 'initial';
  const primaryTo = allPracticeCompleted
    ? `/assessment/${skill.slug}?mode=practice&review=1`
    : `/assessment/${skill.slug}?mode=${primaryMode}`;
  const primaryLabel = !hasStarted
    ? 'Start Initial Assessment'
    : !diagnosticCompleted
    ? 'Continue Assessment'
    : allPracticeCompleted
    ? 'Review Answers'
    : practiceUniqueAnswered === 0
    ? 'Start 50 Practice Questions'
    : 'Continue Practice';

  const progressPct =
    practiceBankTotal > 0
      ? Math.min(100, Math.round((practiceUniqueAnswered / practiceBankTotal) * 100))
      : estimatedProficiencyPct ?? 0;

  return (
    <div className="glass-panel glass-panel-hover flex flex-col justify-between rounded-2xl p-5">
      <div>
        {/* Clickable top section opens Skill Details — never disabled */}
        <Link
          to={detailsUrl}
          className="group block rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-400"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-white transition group-hover:text-cyan-300">
                {skill.name}
              </h3>
              <p className="text-[11px] text-slate-400">{skill.category}</p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                {skill.isSupported ? (
                  <span
                    className={`rounded-md border px-2 py-0.5 font-semibold ${STATUS_BADGE[derivedStatus].cls}`}
                  >
                    {STATUS_BADGE[derivedStatus].label}
                  </span>
                ) : (
                  <>
                    <span className="rounded-md border border-slate-700 bg-space-950 px-2 py-0.5 font-semibold text-slate-300">
                      0/50 Scored Bank
                    </span>
                    <span className="rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-medium text-amber-200">
                      Bank Pending
                    </span>
                  </>
                )}
                <span
                  className={`rounded-md border px-2 py-0.5 font-semibold ${
                    !skill.isSupported
                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                      : estimatedLevel === 'More Evidence Needed'
                      ? 'border-slate-700 bg-space-950 text-slate-300'
                      : 'border-violet-500/40 bg-violet-500/10 text-violet-200'
                  }`}
                >
                  {skill.isSupported ? estimatedLevel : 'Self-Reported'}
                </span>
              </div>
            </div>

            {skill.isSupported ? (
              <AnimatedProgressRing
                value={estimatedProficiencyPct}
                size={60}
                strokeWidth={5}
                color={skill.accentColor}
                label={estimatedProficiencyPct === null ? '—' : `${estimatedProficiencyPct}%`}
                sublabel="Prof."
                reducedMotion={reducedMotion}
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-space-950 text-xs font-bold text-slate-300">
                {skill.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
        </Link>

        {skill.isSupported ? (
          <div className="mt-4 space-y-2.5">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">
                  {diagnosticCompleted
                    ? `Practice: ${practiceUniqueAnswered}/${practiceBankTotal} completed`
                    : hasStarted
                    ? 'Initial assessment in progress'
                    : 'Estimated proficiency'}
                </span>
                <span className="font-semibold text-white">
                  {estimatedProficiencyPct === null
                    ? 'More Evidence Needed'
                    : `${estimatedProficiencyPct}%`}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-space-900">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progressPct}%`,
                    backgroundColor: skill.accentColor,
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-800/80 bg-space-950/60 p-2.5 text-center text-[11px]">
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400">Accuracy</div>
                <div className="font-bold text-white">
                  {accuracyPct === null ? '—' : `${accuracyPct}%`}
                </div>
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400">Completed</div>
                <div className="font-bold text-white">
                  {practiceUniqueAnswered}/{practiceBankTotal}
                </div>
              </div>
              <div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400">Study Time</div>
                <div className="font-bold text-white">{formatStudyDuration(totalStudySeconds)}</div>
              </div>
            </div>

            <div className="text-[10px] text-slate-400">
              Last practiced:{' '}
              <span className="font-medium text-slate-300">
                {formatRelativeWorkedDate(lastWorkedAt)}
              </span>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Scored assessment questions are not published for this skill yet. You can study with
            the optional AI Tutor or request bank prioritization below.
          </p>
        )}
      </div>

      <div className="mt-4 border-t border-slate-800/80 pt-3">
        {skill.isSupported ? (
          <div className="flex flex-wrap gap-2">
            <Link
              to={primaryTo}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500/20 px-3 py-2 text-center text-xs font-semibold text-cyan-200 ring-1 ring-cyan-500/40 hover:bg-cyan-500/30"
            >
              <span>{primaryLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
            <Link
              to={detailsUrl}
              className="rounded-xl border border-slate-700 bg-space-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-violet-400/50"
            >
              View Progress
            </Link>
            <Link
              to={`/transfer/${skill.slug}`}
              className="inline-flex flex-1 items-center justify-center rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              Try a New Scenario
            </Link>
            {onEvidenceDetails && (
              <button
                type="button"
                onClick={onEvidenceDetails}
                className="flex-1 rounded-xl border border-slate-700 bg-space-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-cyan-400"
              >
                Evidence Details
              </button>
            )}
            {onAskTutor && (
              <button
                type="button"
                onClick={onAskTutor}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-violet-500/35 bg-violet-500/10 py-1.5 text-[11px] font-semibold text-violet-200 hover:bg-violet-500/20"
              >
                <Bot className="h-3.5 w-3.5" /> Ask AI Tutor
              </button>
            )}
            {hasStarted && !allPracticeCompleted && (
              <Link
                to={`/assessment/${skill.slug}?mode=${primaryMode}&review=1`}
                className="w-full rounded-xl border border-violet-500/35 bg-violet-500/10 py-1.5 text-center text-[11px] font-semibold text-violet-200 hover:bg-violet-500/20"
              >
                Review Answers
              </Link>
            )}
            {mistakeCount > 0 && (
              <Link
                to={`/answer-history?skill=${skill.slug}&status=incorrect`}
                className="w-full rounded-xl border border-amber-500/35 bg-amber-500/10 py-1.5 text-center text-[11px] font-semibold text-amber-200 hover:bg-amber-500/20"
              >
                Answer History ({mistakeCount} Incorrect · Read-Only)
              </Link>
            )}
            {!mistakeCount && !hasStarted && labRoute && (
              <Link
                to={labRoute}
                className="w-full rounded-xl border border-slate-800 bg-space-950/70 py-1.5 text-center text-[11px] font-medium text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200"
              >
                Open Interactive Lab →
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {onAskTutor && (
              <button
                type="button"
                onClick={onAskTutor}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-100 hover:bg-violet-500/25"
              >
                <Bot className="h-3.5 w-3.5" /> Ask AI Tutor
              </button>
            )}
            <Link
              to={detailsUrl}
              className="rounded-xl border border-slate-700 bg-space-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-violet-400/50"
            >
              View Progress
            </Link>
            <Link
              to={`/transfer/${skill.slug}`}
              className="inline-flex flex-1 items-center justify-center rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              Try a New Scenario
            </Link>
            {onEvidenceDetails && (
              <button
                type="button"
                onClick={onEvidenceDetails}
                className="flex-1 rounded-xl border border-slate-700 bg-space-950 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:border-cyan-400"
              >
                Evidence Details
              </button>
            )}
            {onRequestReview && (
              <button
                type="button"
                disabled={reviewRequested}
                onClick={onRequestReview}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-space-950/80 py-1.5 text-[11px] font-medium text-slate-300 hover:border-amber-400/50 hover:text-white disabled:opacity-60"
              >
                {reviewRequested ? (
                  <>
                    <Clock className="h-3 w-3 text-emerald-300" />
                    <span>Bank Requested</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3 w-3" />
                    <span>Request Scored Bank</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
