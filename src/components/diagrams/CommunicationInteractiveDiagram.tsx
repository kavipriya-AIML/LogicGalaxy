import { useState } from 'react';

const RESPONSES = [
  {
    id: 'empathy-clarify',
    label: 'Empathy + Clarifying Question',
    quote: '“It sounds like the timeline feels tight. Which part is blocking you most right now?”',
    likelyEffect:
      'Often lowers tension and surfaces the concrete blocker quickly, though in urgent incidents you may need a direct time-bound follow-up immediately after.',
    tone: 'Collaborative · Open',
  },
  {
    id: 'direct-fix',
    label: 'Direct Solution Proposal',
    quote: '“Let’s cut Feature B and ship Feature A by Friday.”',
    likelyEffect:
      'Fast and decisive during clear crises, but can feel dismissive or miss hidden risks if teammates have not shared constraints yet.',
    tone: 'Decisive · Task-Focused',
  },
  {
    id: 'structured-status',
    label: 'Structured Status Framing',
    quote: '“Current status: delayed 1 day. Blocker: API timeout. Next step: testing retry cap by 3 PM.”',
    likelyEffect:
      'Reduces ambiguity for stakeholders and managers; works best alongside space for questions about trade-offs.',
    tone: 'Concise · Analytical',
  },
];

export function CommunicationInteractiveDiagram() {
  const [selectedId, setSelectedId] = useState(RESPONSES[0].id);
  const active = RESPONSES.find((r) => r.id === selectedId) ?? RESPONSES[0];

  return (
    <div className="space-y-3 text-xs">
      <div className="rounded-xl border border-slate-800 bg-space-950/75 p-3">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Incoming Message
        </div>
        <p className="mt-1 text-slate-100">
          “I don’t think we can finish the demo before Friday’s review. Everything keeps changing.”
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {RESPONSES.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setSelectedId(r.id)}
            className={`rounded-xl border px-3 py-1.5 font-semibold transition ${
              selectedId === r.id
                ? 'border-cyan-400 bg-cyan-500/20 text-white'
                : 'border-slate-700 bg-space-950 text-slate-300 hover:border-cyan-400/60'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="space-y-2 rounded-xl border border-violet-500/35 bg-violet-500/10 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-violet-200">{active.label}</span>
          <span className="rounded-full bg-space-950 px-2 py-0.5 text-[10px] text-cyan-200">
            {active.tone}
          </span>
        </div>
        <p className="italic text-white">{active.quote}</p>
        <p className="text-[11px] leading-relaxed text-slate-200">
          <strong>Likely effect:</strong> {active.likelyEffect}
        </p>
        <p className="text-[10px] text-amber-200/90">
          Note: No single communication style fits every situation — context, urgency, and audience matter.
        </p>
      </div>
    </div>
  );
}
