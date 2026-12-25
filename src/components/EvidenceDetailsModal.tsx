import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Info, ShieldCheck, X } from 'lucide-react';
import type { EvidenceBasedSkillScore } from '@shared/evidenceEngine';

interface EvidenceDetailsModalProps {
  evidence: EvidenceBasedSkillScore | null;
  onClose: () => void;
}

export function EvidenceDetailsModal({ evidence, onClose }: EvidenceDetailsModalProps) {
  if (!evidence) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Evidence details for ${evidence.skillName}`}
    >
      <div className="glass-panel max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-cyan-500/35 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <ShieldCheck className="h-4 w-4" /> Evidence Breakdown
            </div>
            <h2 className="mt-1 text-2xl font-extrabold text-white">{evidence.skillName}</h2>
            <p className="mt-1 text-xs text-slate-400">
              Evidence Strength:{' '}
              <strong className="text-white">{evidence.evidenceStrength}</strong> ·{' '}
              {evidence.totalObservations} recorded observation
              {evidence.totalObservations === 1 ? '' : 's'}
              {evidence.lastAssessedAt && (
                <> · Last collected {new Date(evidence.lastAssessedAt).toLocaleDateString()}</>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close evidence details"
            className="rounded-xl border border-slate-700 bg-space-950 p-2 text-slate-300 hover:border-cyan-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 5 Transparent Evidence Dimensions */}
        <div className="mt-5 space-y-3">
          {evidence.dimensions.map((d) => (
            <div
              key={d.key}
              className="rounded-2xl border border-slate-800 bg-space-950/75 p-4 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-white">{d.label}</div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      d.status === 'sufficient'
                        ? 'bg-emerald-500/20 text-emerald-200'
                        : d.status === 'insufficient'
                        ? 'bg-amber-500/20 text-amber-200'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {d.status === 'sufficient'
                      ? 'Evidence recorded'
                      : d.status === 'insufficient'
                      ? 'Preliminary'
                      : 'Not assessed'}
                  </span>
                  <span className="font-mono text-sm font-extrabold text-cyan-200">
                    {d.scorePct === null ? 'Not assessed' : `${d.scorePct}%`}
                  </span>
                </div>
              </div>
              {d.scorePct !== null && (
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-space-900">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-400"
                    style={{ width: `${d.scorePct}%` }}
                  />
                </div>
              )}
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span>{d.formulaNote}</span>
                <span>
                  {d.observations} obs.
                  {d.lastCollectedAt && ` · ${new Date(d.lastCollectedAt).toLocaleDateString()}`}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Transfer Summary */}
        <div className="mt-5 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4 text-xs">
          <div className="font-bold text-violet-200">Familiar vs. New Scenario Transfer</div>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-space-950/70 p-3">
              <div className="text-[10px] uppercase text-slate-400">Familiar Scenarios</div>
              <div className="mt-1 text-lg font-extrabold text-white">
                {evidence.transferSummary.familiarAccuracyPct === null
                  ? '—'
                  : `${evidence.transferSummary.familiarAccuracyPct}%`}
              </div>
              <div className="text-[10px] text-slate-400">
                {evidence.transferSummary.familiarCount} observations
              </div>
            </div>
            <div className="rounded-xl bg-space-950/70 p-3">
              <div className="text-[10px] uppercase text-slate-400">Transfer Scenarios</div>
              <div className="mt-1 text-lg font-extrabold text-cyan-200">
                {evidence.transferSummary.transferAccuracyPct === null
                  ? 'Not assessed'
                  : `${evidence.transferSummary.transferAccuracyPct}%`}
              </div>
              <div className="text-[10px] text-slate-400">
                {evidence.transferSummary.transferCount} observations
              </div>
            </div>
          </div>
          {evidence.transferSummary.transferredConcepts.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Transferred: {evidence.transferSummary.transferredConcepts.join(', ')}
            </div>
          )}
        </div>

        {/* Scoring Formula & Limitations */}
        <div className="mt-5 space-y-2 rounded-2xl border border-slate-800 bg-space-950/70 p-4 text-[11px] text-slate-300">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
            <p>
              <strong className="text-white">Formula:</strong> {evidence.formulaExplanation}
            </p>
          </div>
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
            <p>
              <strong className="text-white">Limitations:</strong> {evidence.limitationsNote}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Link
            to={`/transfer/${evidence.skillSlug}`}
            onClick={onClose}
            className="rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
          >
            Try a New Scenario
          </Link>
          <Link
            to={`/concept-map/${evidence.skillSlug}`}
            onClick={onClose}
            className="rounded-xl border border-violet-500/40 bg-violet-500/15 px-3.5 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
          >
            Open Concept Map
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
