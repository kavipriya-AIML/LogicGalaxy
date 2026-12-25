import { useState } from 'react';

export function BusinessAnalyticsInteractiveDiagram() {
  const [orders, setOrders] = useState(500);
  const [unitPrice, setUnitPrice] = useState(100);
  const [discountPct, setDiscountPct] = useState(15);
  const [unitCost, setUnitCost] = useState(55);
  const [fixedCosts, setFixedCosts] = useState(12000);

  const effectivePrice = unitPrice * (1 - discountPct / 100);
  const revenue = Math.round(orders * effectivePrice);
  const variableCosts = Math.round(orders * unitCost);
  const totalCosts = variableCosts + fixedCosts;
  const profit = revenue - totalCosts;
  const marginPct = revenue > 0 ? Math.round((profit / revenue) * 1000) / 10 : 0;
  const maxBar = Math.max(1, revenue, totalCosts);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid gap-2 sm:grid-cols-3">
        <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2">
          Orders: <strong>{orders}</strong>
          <input type="range" min={100} max={1200} step={50} value={orders} onChange={(e) => setOrders(Number(e.target.value))} className="w-full accent-cyan-400" />
        </label>
        <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2">
          Discount: <strong>{discountPct}%</strong>
          <input type="range" min={0} max={50} step={5} value={discountPct} onChange={(e) => setDiscountPct(Number(e.target.value))} className="w-full accent-amber-400" />
        </label>
        <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2">
          Unit Cost: <strong>${unitCost}</strong>
          <input type="range" min={20} max={90} step={5} value={unitCost} onChange={(e) => setUnitCost(Number(e.target.value))} className="w-full accent-rose-400" />
        </label>
        <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2">
          Unit Price: <strong>${unitPrice}</strong>
          <input type="range" min={60} max={180} step={10} value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} className="w-full accent-emerald-400" />
        </label>
        <label className="rounded-xl border border-slate-800 bg-space-950/70 p-2 sm:col-span-2">
          Fixed Expenses: <strong>${fixedCosts.toLocaleString()}</strong>
          <input type="range" min={5000} max={30000} step={1000} value={fixedCosts} onChange={(e) => setFixedCosts(Number(e.target.value))} className="w-full accent-violet-400" />
        </label>
      </div>

      <div className="space-y-2 rounded-xl border border-slate-800 bg-space-950/80 p-3">
        <div className="flex items-center gap-2">
          <span className="w-20 text-slate-400">Revenue</span>
          <div className="flex-1 overflow-hidden rounded-full bg-space-900">
            <div className="h-4 rounded-full bg-cyan-500/80" style={{ width: `${(revenue / maxBar) * 100}%` }} />
          </div>
          <span className="w-20 text-right font-mono text-cyan-200">${revenue.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-20 text-slate-400">Total Costs</span>
          <div className="flex-1 overflow-hidden rounded-full bg-space-900">
            <div className="h-4 rounded-full bg-rose-500/75" style={{ width: `${(totalCosts / maxBar) * 100}%` }} />
          </div>
          <span className="w-20 text-right font-mono text-rose-200">${totalCosts.toLocaleString()}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-2 font-mono text-[11px]">
          <span>Effective price/order: ${effectivePrice.toFixed(2)}</span>
          <strong className={profit >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
            Net Profit: {profit >= 0 ? '+' : ''}${profit.toLocaleString()} ({marginPct}% margin)
          </strong>
        </div>
      </div>
    </div>
  );
}
