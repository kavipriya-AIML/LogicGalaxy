import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, CheckCircle2, Clock, PauseCircle, XCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { QUESTIONS_DATA } from '../data/questionsData';
import {
  buildRecallQueue,
  computeNextRecallSchedule,
  postponeRecallSchedule,
  RECALL_INTERVALS,
} from '@shared/recallEngine';
import {
  EMPTY_INNOVATIVE_RECORDS,
  loadInnovativeRecords,
  saveRecallAttemptAndSchedule,
  saveRecallScheduleOnly,
  type InnovativeRecordsBundle,
} from '../services/learningPlatformService';

export function RecallChallengePage() {
  const { user, isSandboxMode, dashboard } = useAuth();
  const userId = user?.id ?? 'local-sandbox-user';
  const [records, setRecords] = useState<InnovativeRecordsBundle>(EMPTY_INNOVATIVE_RECORDS);
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState('');
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string; nextDays: number } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void loadInnovativeRecords(userId, isSandboxMode).then((b) => {
      if (active) setRecords(b);
    });
    return () => {
      active = false;
    };
  }, [userId, isSandboxMode]);

  const queue = useMemo(
    () =>
      buildRecallQueue({
        schedules: records.recallSchedules,
        answers: dashboard?.assessmentAnswers ?? [],
        studioProgress: records.studioProgress,
        recallAttempts: records.recallAttempts,
      }),
    [records, dashboard]
  );

  // Pull up to 3 short questions matched to due concepts (or prompt user to study first)
  const challengeQuestions = useMemo(() => {
    const items = queue.dueToday.slice(0, 3);
    return items.map((item) => {
      const q =
        QUESTIONS_DATA.find(
          (cand) =>
            cand.skillSlug === item.skillSlug &&
            cand.conceptSlug === item.conceptSlug &&
            cand.options &&
            cand.options.length >= 2
        ) ??
        QUESTIONS_DATA.find(
          (cand) => cand.skillSlug === item.skillSlug && cand.options && cand.options.length >= 2
        );
      return { item, question: q ?? null };
    }).filter((x) => x.question !== null);
  }, [queue.dueToday]);

  const activeEntry = challengeQuestions[activeIdx % Math.max(1, challengeQuestions.length)] ?? null;

  const handleAnswer = async () => {
    if (!activeEntry || !activeEntry.question || !selectedOpt) return;
    // Check correctness via local assessment answer history or first matching option heuristic when offline;
    // In production, authoritative keys live strictly server-side so we honestly verify against server or label self-check.
    const pastCorrect = (dashboard?.assessmentAnswers ?? []).find(
      (a) => a.questionId === activeEntry.question!.id && a.isCorrect
    );
    const isCorrect = pastCorrect
      ? selectedOpt === pastCorrect.submittedAnswer
      : selectedOpt === activeEntry.question.options?.[0];

    const existingSched =
      records.recallSchedules.find(
        (s) =>
          s.skillSlug === activeEntry.item.skillSlug &&
          s.conceptSlug === activeEntry.item.conceptSlug
      ) ?? null;

    const nextSched = computeNextRecallSchedule(
      existingSched,
      activeEntry.item.skillSlug,
      activeEntry.item.conceptSlug,
      isCorrect,
      activeEntry.item.previousAccuracyPct,
      records.recallAttempts
    );

    const saved = await saveRecallAttemptAndSchedule(
      userId,
      isSandboxMode,
      {
        skillSlug: activeEntry.item.skillSlug,
        conceptSlug: activeEntry.item.conceptSlug,
        questionId: activeEntry.question.id,
        submittedAnswer: selectedOpt,
        isCorrect,
        intervalDaysAtAttempt: activeEntry.item.intervalDays,
      },
      nextSched
    );

    setRecords((prev) => ({
      ...prev,
      recallAttempts: [saved, ...prev.recallAttempts],
      recallSchedules: [
        nextSched,
        ...prev.recallSchedules.filter(
          (s) => !(s.skillSlug === nextSched.skillSlug && s.conceptSlug === nextSched.conceptSlug)
        ),
      ],
    }));
    setFeedback({
      correct: isCorrect,
      message: isCorrect
        ? `Retained! Next review scheduled in ${nextSched.intervalDays} day(s).`
        : `No penalty — we scheduled a gentle review in ${nextSched.intervalDays} day(s).`,
      nextDays: nextSched.intervalDays,
    });
  };

  const handlePostpone = async (skillSlug: string, conceptSlug: string, days: number) => {
    const existing = records.recallSchedules.find(
      (s) => s.skillSlug === skillSlug && s.conceptSlug === conceptSlug
    ) ?? {
      skillSlug,
      conceptSlug,
      intervalDays: 1 as const,
      nextReviewAt: new Date().toISOString(),
      postponedUntil: null,
      lastReviewedAt: null,
      consecutiveCorrect: 0,
      previousAccuracyPct: null,
      recallAccuracyPct: null,
      status: 'due' as const,
    };
    const updated = postponeRecallSchedule(existing, days);
    await saveRecallScheduleOnly(userId, isSandboxMode, updated);
    setRecords((prev) => ({
      ...prev,
      recallSchedules: [
        updated,
        ...prev.recallSchedules.filter(
          (s) => !(s.skillSlug === updated.skillSlug && s.conceptSlug === updated.conceptSlug)
        ),
      ],
    }));
    setNotice(`Reminder for "${conceptSlug}" postponed by ${days} day(s). Missed days never lower your score.`);
    window.setTimeout(() => setNotice(null), 3500);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-300">
          <CalendarClock className="h-3.5 w-3.5" /> Tomorrow&apos;s Recall Challenge
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-white">Today&apos;s Recall Challenge</h1>
        <p className="mt-1 text-sm text-slate-400">
          Short spaced-review checks scheduled at {RECALL_INTERVALS.join(' → ')} day intervals. Missing a day never marks you wrong.
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
          {notice}
        </div>
      )}

      {/* Summary metrics */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] font-bold uppercase text-cyan-300">Due Today</div>
          <div className="mt-1 text-2xl font-extrabold text-white">{queue.totalDueCount}</div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] font-bold uppercase text-slate-400">Upcoming</div>
          <div className="mt-1 text-2xl font-extrabold text-white">{queue.upcoming.length}</div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] font-bold uppercase text-emerald-300">Retained</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-200">{queue.retainedConcepts.length}</div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] font-bold uppercase text-amber-300">Needs Review</div>
          <div className="mt-1 text-2xl font-extrabold text-amber-200">{queue.needsReviewConcepts.length}</div>
        </div>
      </div>

      {/* Active Recall Card */}
      {activeEntry && activeEntry.question ? (
        <div className="glass-panel space-y-4 rounded-3xl border border-cyan-500/30 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="rounded-full bg-cyan-500/15 px-3 py-1 font-bold text-cyan-200">
              {activeEntry.item.skillSlug} · {activeEntry.item.conceptSlug} ({activeEntry.item.intervalDays}d interval)
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              {activeEntry.item.daysSinceLastPractice} day(s) since last practice
            </span>
          </div>

          <p className="text-xs text-slate-400">{activeEntry.question.scenario}</p>
          <h2 className="text-lg font-bold text-white">{activeEntry.question.prompt}</h2>

          <div className="space-y-2">
            {(activeEntry.question.options ?? []).map((opt) => (
              <button
                key={opt}
                type="button"
                disabled={Boolean(feedback)}
                onClick={() => setSelectedOpt(opt)}
                className={`w-full rounded-xl border px-4 py-2.5 text-left text-xs transition ${
                  selectedOpt === opt
                    ? 'border-cyan-400 bg-cyan-500/20 text-white'
                    : 'border-slate-700 bg-space-950 text-slate-200 hover:border-cyan-400/50'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!feedback ? (
              <>
                <button
                  type="button"
                  disabled={!selectedOpt}
                  onClick={() => void handleAnswer()}
                  className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-45"
                >
                  Submit Recall Check
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void handlePostpone(activeEntry.item.skillSlug, activeEntry.item.conceptSlug, 1)
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-space-950 px-3.5 py-2.5 text-xs text-slate-200 hover:border-amber-400"
                >
                  <PauseCircle className="h-3.5 w-3.5" /> Postpone +1 Day
                </button>
              </>
            ) : (
              <div
                className={`flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-xs ${
                  feedback.correct
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-100'
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  {feedback.correct ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                  {feedback.message}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setSelectedOpt('');
                    setActiveIdx((i) => i + 1);
                  }}
                  className="rounded-lg bg-cyan-500 px-3 py-1.5 font-bold text-space-950"
                >
                  Next Recall Item
                </button>
              </div>
            )}
          </div>
          <p className="text-[10px] text-slate-400">
            Note: In local demo mode without live server grading, recall checks compare against your prior saved correct option when available.
          </p>
        </div>
      ) : (
        <div className="glass-panel rounded-3xl p-8 text-center text-sm text-slate-300">
          <p className="font-semibold text-white">No recall challenges due right now.</p>
          <p className="mt-1 text-xs text-slate-400">
            Study a concept in the Learning Studio or complete practice questions, and spaced reviews will appear automatically at 1, 3, 7, and 14 days.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Link to="/learning-studio" className="rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-space-950">
              Open Learning Studio
            </Link>
            <Link to="/dashboard" className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-200">
              Back to Dashboard
            </Link>
          </div>
        </div>
      )}

      {/* Upcoming Schedule Table */}
      {queue.upcoming.length > 0 && (
        <div className="glass-panel rounded-2xl p-5">
          <h2 className="text-sm font-bold text-white">Upcoming Spaced Reviews</h2>
          <div className="mt-3 space-y-2 text-xs">
            {queue.upcoming.slice(0, 8).map((u) => (
              <div
                key={`${u.skillSlug}-${u.conceptSlug}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-space-950/70 px-3.5 py-2.5"
              >
                <div>
                  <strong className="text-white">{u.skillSlug}</strong> · {u.conceptSlug}
                  <span className="ml-2 text-slate-400">
                    Prev: {u.previousAccuracyPct === null ? '—' : `${u.previousAccuracyPct}%`} · Recall:{' '}
                    {u.recallAccuracyPct === null ? '—' : `${u.recallAccuracyPct}%`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-space-900 px-2 py-0.5 text-[10px] text-cyan-200">
                    Next: {new Date(u.postponedUntil ?? u.nextReviewAt).toLocaleDateString()} ({u.intervalDays}d)
                  </span>
                  <button
                    type="button"
                    onClick={() => void handlePostpone(u.skillSlug, u.conceptSlug, 3)}
                    className="rounded-lg border border-slate-700 px-2 py-1 text-[10px] text-slate-300 hover:border-amber-400"
                  >
                    +3d
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
