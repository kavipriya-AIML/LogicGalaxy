import type { RelationshipVisualData } from '../../types/visualization';

interface RelationshipGraphProps {
  data: RelationshipVisualData;
  submitted?: boolean;
}

const ROLE_STYLES: Record<string, string> = {
  premise: 'border-cyan-500/50 bg-cyan-500/15 text-cyan-100',
  claim: 'border-amber-500/50 bg-amber-500/15 text-amber-100',
  entity: 'border-slate-600 bg-space-900 text-slate-100',
  factor: 'border-violet-500/50 bg-violet-500/15 text-violet-100',
  option: 'border-sky-500/50 bg-sky-500/15 text-sky-100',
  outcome: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-100',
};

const EDGE_COLOR: Record<string, string> = {
  implies: '#22d3ee',
  supports: '#34d399',
  blocks: '#f59e0b',
  questions: '#a78bfa',
  contradicts: '#f43f5e',
};

export function RelationshipGraph({ data }: RelationshipGraphProps) {
  const nodeMap = new Map(data.nodes.map((n) => [n.id, n]));

  return (
    <div className="space-y-4">
      <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
        {data.title ?? 'Relationship & Logic Diagram'}
      </div>

      {/* Premise / Fact nodes */}
      <div className="grid gap-2 sm:grid-cols-2">
        {data.nodes.map((node) => (
          <div
            key={node.id}
            className={`rounded-xl border px-3 py-2.5 text-xs ${ROLE_STYLES[node.role ?? 'entity'] ?? ROLE_STYLES.entity}`}
          >
            <div className="text-[9px] font-bold uppercase tracking-wider opacity-75">
              {node.role ?? 'node'}
            </div>
            <div className="mt-0.5 font-semibold leading-snug">{node.label}</div>
          </div>
        ))}
      </div>

      {/* Labeled relationships */}
      {data.edges.length > 0 && (
        <div className="space-y-1.5 rounded-xl border border-slate-800 bg-space-950/80 p-3">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Stated Connections
          </div>
          {data.edges.map((edge, idx) => {
            const fromLabel = nodeMap.get(edge.from)?.label ?? edge.from;
            const toLabel = nodeMap.get(edge.to)?.label ?? edge.to;
            const color = EDGE_COLOR[edge.kind ?? 'implies'] ?? '#94a3b8';
            return (
              <div key={idx} className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-200">
                <span className="font-semibold text-white">{fromLabel}</span>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{ backgroundColor: `${color}22`, color, border: `1px solid ${color}55` }}
                >
                  — {edge.label} →
                </span>
                <span className="font-semibold text-white">{toLabel}</span>
              </div>
            );
          })}
        </div>
      )}

      {data.premises && data.premises.length > 0 && (
        <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/5 p-3 text-xs text-slate-200">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
            Premises
          </div>
          <ul className="space-y-1">
            {data.premises.map((p, i) => (
              <li key={i}>• {p}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
