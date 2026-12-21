import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Clock, Play, ShieldCheck, Trash2 } from 'lucide-react';
import { SKILLS_CATALOG } from '../data/skillsCatalog';
import type { AssessmentFocusEvent, AssessmentSession } from '../types';

interface AssessmentSessionHistoryProps {
  sessions: AssessmentSession[];
  focusEvents: AssessmentFocusEvent[];
  onClearHistory?: () => Promise<void> | void;
  compact?: boolean;
}

export function AssessmentSessionHistory({
  sessions,
  focusEvents,
  onClearHistory,
  compact = false,
}: AssessmentSessionHistoryProps) {
  const [clearing, setClearing] = useState(false);

  const visibleSessions = sessions
    .slice()
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
    .slice(0, compact ? 6 : 20);

  const eventsBySession = new Map<string, AssessmentFocusEvent[]>();
  for (const ev of focusEvents) {
    const arr = eventsBySession.get(ev.sessionId) ?? [];
    arr.push(ev);
    eventsBySession.set(ev.sessionId, arr);
  }

  const skillNameFor = (slug: string) =>
    SKILLS_CATALOG.find((s) => s.slug === slug)?.name ?? slug.replace(/-/g, ' ');

  const modeLabel = (mode: string) =>
    mode === 'initial'
      ? '5Q Level Test'
      : mode === 'mistakes'
      ? 'Mistake Review'
      : '50Q Practice';

  const handleClear = async () => {
    if (!onClearHistory) return;
    setClearing(true);
    try {
      await onClearHistory();
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="glass-panel space-y-4 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">Assessment Session History</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Private metadata only — never stores webcam frames, screenshots, or video. Any focus or
            object events are uncertain observations and never treated as proof of cheating.
          </p>
        </div>
        {onClearHistory && focusEvents.length > 0 && (
          <button
            type="button"
            disabled={clearing}
            onClick={() => void handleClear()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-900 px-3 py-1.5 text-[11px] font-semibold text-slate-300 hover:border-rose-400/50 hover:text-rose-200 disabled:opacity-50"
          >
            <Trash2 className="h-3 w-3" /> {clearing ? 'Clearing...' : 'Clear Focus Events'}
          </button>
        )}
      </div>

      {visibleSessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 bg-space-950/50 p-6 text-center text-xs text-slate-400">
          No assessment sessions recorded yet. Start a 5Q Level Test or 50Q Practice session to see history here.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Skill &amp; Assessment</th>
                <th className="py-2 pr-3">Start / End</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Observations / Reason</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {visibleSessions.map((sess) => {
                const sessEvents = eventsBySession.get(sess.id) ?? [];
                const intCount =
                  sess.interruptionCount ??
                  sessEvents.filter((e) => e.eventType !== 'session_resumed').length;
                const latestReason =
                  sess.lastInterruptionReason ??
                  sessEvents.find((e) => e.eventType !== 'session_resumed')?.reasonLabel ??
                  null;
                const completedCount = sess.questionOrder?.length
                  ? Math.max(0, sess.questionOrder.length - (sess.currentQuestionId ? 1 : 0))
                  : sessEvents[0]?.completedQuestions ?? 0;
                const wasResumed = Boolean(
                  sess.resumedAt || sessEvents.some((e) => e.eventType === 'session_resumed')
                );
                const startTime = new Date(sess.startedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                });
                const endTime = sess.completedAt
                  ? new Date(sess.completedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : sess.interruptedAt
                  ? new Date(sess.interruptedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '—';

                return (
                  <tr key={sess.id} className="text-slate-200">
                    <td className="py-2.5 pr-3 whitespace-nowrap text-slate-300">
                      {new Date(sess.startedAt).toLocaleDateString(undefined, {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-white capitalize">
                        {skillNameFor(sess.skillSlug)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {modeLabel(sess.mode)} · {completedCount}/{sess.mode === 'initial' ? 5 : 50} completed · ID {sess.id.slice(0, 8)}
                        {sess.assistedByTutor ? ' · Tutor assisted' : ''}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap text-[11px] text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {startTime} – {endTime}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      {sess.status === 'interrupted' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                          <AlertCircle className="h-3 w-3" /> Paused
                        </span>
                      ) : sess.status === 'completed' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                          <ShieldCheck className="h-3 w-3" /> Completed
                        </span>
                      ) : (
                        <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-200">
                          {wasResumed ? 'Resumed' : 'In Progress'}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-[11px] text-slate-300">
                      {intCount > 0 ? (
                        <div>
                          <span className="font-semibold text-amber-200">{intCount} observation(s)</span>
                          {latestReason && <span className="text-slate-400"> · {latestReason} (uncertain)</span>}
                          {wasResumed && (
                            <span className="ml-1 text-emerald-300">(Resumed)</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-500">None</span>
                      )}
                    </td>
                    <td className="py-2.5 text-right">
                      {sess.status === 'interrupted' || sess.status === 'in_progress' ? (
                        <Link
                          to={`/assessment/${sess.skillSlug}?mode=${sess.mode}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/20 px-2.5 py-1 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/30"
                        >
                          <Play className="h-3 w-3" /> Resume
                        </Link>
                      ) : (
                        <Link
                          to={`/skills/${sess.skillSlug}`}
                          className="text-[11px] font-semibold text-slate-400 hover:text-cyan-200"
                        >
                          View
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-[10px] text-slate-500">
        Retention &amp; deletion: Focus event metadata is stored privately under your account and can
        be cleared anytime using "Clear Focus Events" above, or completely removed when deleting your
        account in Settings.
      </p>
    </div>
  );
}
