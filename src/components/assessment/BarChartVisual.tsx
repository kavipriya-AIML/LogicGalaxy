import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BarChartVisualData } from '../../types/visualization';

interface BarChartVisualProps {
  data: BarChartVisualData;
  reducedMotion?: boolean;
}

export function BarChartVisual({ data, reducedMotion = false }: BarChartVisualProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          {data.title ?? 'Scenario Data Chart'}
        </span>
        {data.yLabel && (
          <span className="rounded-full border border-slate-700 bg-space-950 px-2 py-0.5 text-[10px] text-slate-300">
            {data.yLabel}
          </span>
        )}
      </div>

      <div className="h-52 w-full rounded-2xl border border-slate-800 bg-space-950/90 p-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.points} margin={{ top: 10, right: 12, left: -10, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="label" tick={{ fill: '#cbd5e1', fontSize: 10 }} axisLine={{ stroke: '#334155' }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={{ stroke: '#334155' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0b1124',
                border: '1px solid #334155',
                borderRadius: '0.75rem',
                fontSize: '12px',
                color: '#f8fafc',
              }}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} isAnimationActive={!reducedMotion}>
              {data.points.map((pt, idx) => (
                <Cell key={idx} fill={pt.highlight ? '#a855f7' : '#22d3ee'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {data.table && (
        <div className="overflow-x-auto rounded-xl border border-slate-800 bg-space-950/80">
          <table className="w-full text-left text-[11px]">
            <thead className="bg-space-900 text-cyan-200">
              <tr>
                {data.table.headers.map((h) => (
                  <th key={h} className="px-3 py-1.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-200">
              {data.table.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-1.5 font-mono">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
