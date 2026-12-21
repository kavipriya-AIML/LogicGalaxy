import { ArrowRight, Database } from 'lucide-react';
import type { DatabaseTableVisualData } from '../../types/visualization';

interface DatabaseTableViewProps {
  data: DatabaseTableVisualData;
}

export function DatabaseTableView({ data }: DatabaseTableViewProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-300">
        <Database className="h-4 w-4" /> Database Tables &amp; Query Stages
      </div>

      {data.tables.map((tbl) => (
        <div key={tbl.name} className="overflow-hidden rounded-xl border border-slate-800 bg-space-950/90">
          <div className="border-b border-slate-800 bg-space-900/90 px-3 py-1.5 font-mono text-[11px] font-bold text-cyan-300">
            table: {tbl.name}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="border-b border-slate-800 text-slate-400">
                <tr>
                  {tbl.columns.map((col) => (
                    <th key={col} className="px-3 py-1.5 font-mono font-semibold">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-slate-200">
                {tbl.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((val, cIdx) => (
                      <td key={cIdx} className="px-3 py-1.5">
                        {val === null ? (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                            NULL
                          </span>
                        ) : (
                          String(val)
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {data.querySnippet && (
        <pre className="overflow-x-auto rounded-xl border border-violet-500/30 bg-space-950 p-3 font-mono text-[11px] text-cyan-200">
          <code>{data.querySnippet}</code>
        </pre>
      )}

      {data.stages && data.stages.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {data.stages.map((st, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span className="rounded-lg border border-slate-700 bg-space-900 px-2.5 py-1 font-mono text-[10px] font-semibold text-slate-200">
                {st}
              </span>
              {idx < data.stages!.length - 1 && (
                <ArrowRight className="h-3 w-3 text-violet-400" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      )}

      {data.note && <p className="text-[11px] text-slate-400">{data.note}</p>}
    </div>
  );
}
