import { useState } from 'react';

const SCHEMA_FIELDS = [
  { key: 'id', type: 'ID!', sample: 'u-101' },
  { key: 'name', type: 'String!', sample: 'Karthik' },
  { key: 'role', type: 'Role!', sample: 'ANALYST' },
  { key: 'skills', type: '[Skill!]!', sample: [{ name: 'SQL', level: 'Intermediate' }] },
] as const;

export function GraphQLInteractiveDiagram() {
  const [selected, setSelected] = useState<string[]>(['id', 'name']);

  const toggle = (k: string) => {
    setSelected((prev) =>
      prev.includes(k) ? (prev.length > 1 ? prev.filter((x) => x !== k) : prev) : [...prev, k]
    );
  };

  const queryLines = selected.map((k) =>
    k === 'skills' ? '    skills {\n      name\n      level\n    }' : `    ${k}`
  );
  const query = `query {\n  learner(id: "u-101") {\n${queryLines.join('\n')}\n  }\n}`;

  const responseObj: Record<string, unknown> = {};
  for (const f of SCHEMA_FIELDS) {
    if (selected.includes(f.key)) responseObj[f.key] = f.sample;
  }

  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap gap-2">
        {SCHEMA_FIELDS.map((f) => {
          const active = selected.includes(f.key);
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => toggle(f.key)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] ${
                active
                  ? 'border-cyan-400 bg-cyan-500/20 text-white'
                  : 'border-slate-700 bg-space-950 text-slate-400'
              }`}
            >
              {f.key}: <span className="text-violet-300">{f.type}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#040714] p-3">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
            Selected Query
          </div>
          <pre className="font-mono text-[11px] text-cyan-100">{query}</pre>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#040714] p-3">
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            Exact Response ({selected.length} fields — zero overfetching)
          </div>
          <pre className="font-mono text-[11px] text-emerald-200">
            {JSON.stringify({ data: { learner: responseObj } }, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
}
