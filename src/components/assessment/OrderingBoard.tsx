import { ArrowDown, ArrowUp, CheckCircle2, Link2 } from 'lucide-react';
import type { OrderingVisualData } from '../../types/visualization';

interface OrderingBoardProps {
  data: OrderingVisualData;
  orderedItems?: string[];
  onMoveItem?: (idx: number, dir: -1 | 1) => void;
  submitted?: boolean;
  correctSummary?: string;
}

export function OrderingBoard({
  data,
  orderedItems,
  onMoveItem,
  submitted = false,
  correctSummary,
}: OrderingBoardProps) {
  const items = orderedItems && orderedItems.length > 0 ? orderedItems : data.items;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          {data.label ?? 'Ordering & Constraint Board'}
        </span>
        <span className="rounded-full border border-slate-700 bg-space-950 px-2.5 py-0.5 text-[10px] text-slate-300">
          {items.length} slots
        </span>
      </div>

      {/* Interactive Slot Cards */}
      <div className="space-y-2" role="list" aria-label="Ordering slots">
        {items.map((item, idx) => (
          <div key={`${item}-${idx}`} role="listitem" className="relative">
            <div className="flex items-center gap-3 rounded-xl border border-slate-700/90 bg-space-950/90 p-3 transition">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-xs font-extrabold text-cyan-200">
                {idx + 1}
              </div>
              <div className="min-w-0 flex-1 text-xs font-medium text-slate-100">{item}</div>
              {onMoveItem && !submitted && (
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label={`Move ${item} up`}
                    disabled={idx === 0}
                    onClick={() => onMoveItem(idx, -1)}
                    className="rounded-lg border border-slate-700 bg-space-900 p-1 text-slate-300 hover:border-cyan-400 hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${item} down`}
                    disabled={idx === items.length - 1}
                    onClick={() => onMoveItem(idx, 1)}
                    className="rounded-lg border border-slate-700 bg-space-900 p-1 text-slate-300 hover:border-cyan-400 hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
            {idx < items.length - 1 && (
              <div className="flex justify-center py-0.5 text-slate-600" aria-hidden="true">
                <ArrowDown className="h-3 w-3" />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Stated Constraints */}
      {data.constraints.length > 0 && (
        <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-3">
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-200">
            <Link2 className="h-3.5 w-3.5" /> Stated Constraints
          </div>
          <ul className="space-y-1 text-xs text-slate-200">
            {data.constraints.map((c, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {submitted && correctSummary && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-100">
          <div className="mb-1 flex items-center gap-1.5 font-bold text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" /> Validated Order
          </div>
          <div>{correctSummary}</div>
        </div>
      )}
    </div>
  );
}
