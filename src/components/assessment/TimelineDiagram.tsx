import { Clock } from 'lucide-react';
import type { TimelineVisualData } from '../../types/visualization';

interface TimelineDiagramProps {
  data: TimelineVisualData;
}

const PRIORITY_COLOR: Record<string, string> = {
  critical: '#f43f5e',
  high: '#f59e0b',
  medium: '#22d3ee',
  low: '#64748b',
};

export function TimelineDiagram({ data }: TimelineDiagramProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          {data.title ?? 'Schedule & Deadlines'}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-space-950 px-2.5 py-0.5 text-[10px] text-slate-300">
          <Clock className="h-3 w-3 text-cyan-300" /> {data.horizonLabel}
        </span>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-800 bg-space-950/90 p-4">
        {data.items.map((item, idx) => {
          const left = Math.max(0, Math.min(95, item.startPct ?? 0));
          const width = Math.max(8, Math.min(100 - left, item.spanPct ?? 40));
          const color = PRIORITY_COLOR[item.priority ?? 'medium'] ?? '#22d3ee';
          return (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-white">{item.label}</span>
                <span className="text-[11px] text-slate-400">{item.window}</span>
              </div>
              <div className="relative h-4 overflow-hidden rounded-full bg-space-900">
                <div
                  className="absolute top-0 h-full rounded-full"
                  style={{ left: `${left}%`, width: `${width}%`, backgroundColor: color }}
                />
              </div>
              {item.dependency && (
                <div className="text-[10px] text-violet-300">Depends on: {item.dependency}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
