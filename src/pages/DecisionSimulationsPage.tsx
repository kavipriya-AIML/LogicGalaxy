import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, GitBranch } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { DECISION_SIMULATIONS } from '../data/decisionSimulationsData';
import {
  loadInnovativeRecords,
  saveSimulationAttempt,
} from '../services/learningPlatformService';
import type { EvidenceSimulationAttempt } from '@shared/evidenceEngine';

export function DecisionSimulationsPage() {
  const { user, isSandboxMode } = useAuth();
  const userId = user?.id ?? 'local-sandbox-user';
  const [selectedId, setSelectedId] = useState(DECISION_SIMULATIONS[0].id);
  const [inspected, setInspected] = useState<string[]>([]);
  const [reasoning, setReasoning] = useState('');
  const [chosenId, setChosenId] = useState('');
  const [savedResult, setSavedResult] = useState<{
    outcomeTitle: string;
    consequence: string;
    tradeoffNote: string;
    scorePct: number;
  } | null>(null);
  const [history, setHistory] = useState<EvidenceSimulationAttempt[]>([]);

  useEffect(() => {
    let active = true;
    void loadInnovativeRecords(userId, isSandboxMode).then((b) => {
      if (active) setHistory(b.simulationAttempts);
    });
    return () => {
      active = false;
    };
  }, [userId, isSandboxMode]);

  const active =
    DECISION_SIMULATIONS.find((s) => s.id === selectedId) ?? DECISION_SIMULATIONS[0];

  useEffect(() => {
    setInspected([]);
    setReasoning('');
    setChosenId('');
    setSavedResult(null);
  }, [selectedId]);

  const inspectClue = (id: string) => {
    setInspected((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleDecide = async () => {
    const choice = active.choices.find((c) => c.id === chosenId);
    if (!choice) return;
    const saved = await saveSimulationAttempt(userId, isSandboxMode, {
      simulationId: active.id,
      skillSlug: active.skillSlug,
      inspectedClues: inspected,
      decisions: [{ stepId: 'final', choiceId: choice.id }],
      reasoningText: reasoning,
      outcomeId: choice.outcomeId,
      scorePct: choice.scorePct,
    });
    setHistory((prev) => [saved, ...prev]);
    setSavedResult({
      outcomeTitle: choice.outcomeTitle,
      consequence: choice.consequence,
      tradeoffNote: choice.tradeoffNote,
      scorePct: choice.scorePct,
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-300">
          <GitBranch className="h-3.5 w-3.5" /> Realistic Decision Simulations
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-white">Decisions Change the Outcome</h1>
        <p className="mt-1 text-sm text-slate-400">
          Inspect evidence clues first, explain your reasoning, and compare consequences — multiple reasonable paths are honored transparently.
        </p>
      </div>

      {/* Selector */}
      <div className="flex flex-wrap gap-2">
        {DECISION_SIMULATIONS.map((sim) => {
          const done = history.find((h) => h.simulationId === sim.id);
          return (
            <button
              key={sim.id}
              type="button"
              onClick={() => setSelectedId(sim.id)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                selectedId === sim.id
                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                  : 'border-slate-800 bg-space-950 text-slate-300 hover:border-slate-700'
              }`}
            >
              {sim.skillName}: {sim.title}
              {done && <span className="ml-1.5 text-emerald-300">({done.scorePct}%)</span>}
            </button>
          );
        })}
      </div>

      <div className="glass-panel space-y-5 rounded-3xl p-6">
        <div>
          <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[10px] font-bold text-violet-200">
            {active.skillName}
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-white">{active.title}</h2>
          <p className="mt-1 text-sm text-slate-300">{active.brief}</p>
        </div>

        {/* Step 1: Inspect Information */}
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
            Step 1 — Inspect Evidence ({inspected.length}/{active.clues.length} inspected)
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {active.clues.map((c) => {
              const open = inspected.includes(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => inspectClue(c.id)}
                  className={`rounded-2xl border p-4 text-left text-xs transition ${
                    open
                      ? 'border-cyan-500/50 bg-cyan-500/10 text-slate-100'
                      : 'border-slate-700 bg-space-950 text-slate-300 hover:border-cyan-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-bold text-white">
                    <span>{c.label}</span>
                    <Eye className="h-3.5 w-3.5 text-cyan-300" />
                  </div>
                  <p className="mt-2 leading-relaxed">
                    {open ? c.detail : 'Click to inspect this data panel before deciding.'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Decision & Reasoning */}
        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-violet-300">
            Step 2 — Choose Your Decision
          </div>
          <div className="space-y-2">
            {active.choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                disabled={Boolean(savedResult)}
                onClick={() => setChosenId(ch.id)}
                className={`w-full rounded-xl border px-4 py-3 text-left text-xs font-semibold transition ${
                  chosenId === ch.id
                    ? 'border-cyan-400 bg-cyan-500/20 text-white'
                    : 'border-slate-700 bg-space-950 text-slate-200 hover:border-cyan-400/50'
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>

          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-slate-300">Your Reasoning (optional but saved as evidence)</span>
            <textarea
              rows={3}
              disabled={Boolean(savedResult)}
              value={reasoning}
              onChange={(e) => setReasoning(e.target.value)}
              placeholder="Explain why this option balances the evidence and trade-offs..."
              className="w-full rounded-xl border border-slate-700 bg-space-950 p-3 text-white focus:border-cyan-400 focus:outline-none"
            />
          </label>
        </div>

        {!savedResult ? (
          <button
            type="button"
            disabled={!chosenId}
            onClick={() => void handleDecide()}
            className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-500 py-3 text-sm font-bold text-white disabled:opacity-45"
          >
            Commit Decision &amp; See Consequence
          </button>
        ) : (
          <div className="space-y-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-xs text-emerald-100">
            <div className="flex items-center gap-2 text-base font-extrabold text-white">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              {savedResult.outcomeTitle} ({savedResult.scorePct}% evidence score)
            </div>
            <p className="text-sm leading-relaxed text-slate-100">{savedResult.consequence}</p>
            <p className="text-[11px] text-amber-200">
              <strong>Trade-off:</strong> {savedResult.tradeoffNote}
            </p>
            <p className="text-[11px] text-slate-300">
              Clues inspected: {inspected.length}/{active.clues.length}. Recorded under <strong>Scenario performance</strong>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
