import { useState } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';
import type { AIFeedbackResponse } from '../types';
import { askAIMentor } from '../services/dataService';
import { useAuth } from '../hooks/useAuth';

interface AIMentorPanelProps {
  skillSlug: 'python' | 'sql';
  conceptSlug?: string;
  missionTitle?: string;
  objective?: string;
  code?: string;
  errorMessage?: string;
  latestFeedback?: AIFeedbackResponse | null;
}

export function AIMentorPanel({
  skillSlug,
  conceptSlug,
  missionTitle,
  objective,
  code,
  errorMessage,
  latestFeedback,
}: AIMentorPanelProps) {
  const { isSandboxMode } = useAuth();
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [responses, setResponses] = useState<AIFeedbackResponse[]>([]);
  const [err, setErr] = useState<string | null>(null);

  const displayed = latestFeedback ? [latestFeedback, ...responses] : responses;

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    setErr(null);
    try {
      const res = await askAIMentor({
        isSandbox: isSandboxMode,
        skillSlug,
        conceptSlug,
        missionTitle,
        objective,
        code,
        errorMessage,
        studentQuestion: question.trim(),
      });
      setResponses((prev) => [res, ...prev]);
      setQuestion('');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to reach mentor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Sparky · AI Mentor</h3>
            <p className="text-[11px] text-slate-400">
              Concept tips, mistake guidance & next-step questions
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleAsk} className="mt-3 flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={`Ask Sparky about ${conceptSlug ?? skillSlug}...`}
          className="flex-1 rounded-xl border border-slate-700 bg-space-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="flex items-center gap-1 rounded-xl bg-cyan-500/20 px-3 py-2 text-xs font-semibold text-cyan-200 ring-1 ring-cyan-500/40 hover:bg-cyan-500/30 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{loading ? '...' : 'Ask'}</span>
        </button>
      </form>

      {err && <p className="mt-2 text-xs text-rose-300">{err}</p>}

      <div className="mt-3 space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {displayed.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-space-950/60 p-3 text-xs text-slate-400">
            Submit your code or ask a question above to get tailored feedback from Sparky.
          </div>
        ) : (
          displayed.map((item, idx) => (
            <div key={idx} className="rounded-xl border border-slate-700/70 bg-space-950/80 p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    item.isFallback
                      ? 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30'
                      : 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  {item.isFallback ? 'Rule-Based Fallback (Not LLM)' : item.modelLabel}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-200">{item.message}</p>
              {item.followUpQuestion && (
                <p className="mt-1.5 text-xs font-medium text-cyan-300">
                  Follow-up: {item.followUpQuestion}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
