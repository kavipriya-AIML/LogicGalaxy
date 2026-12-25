import { useMemo, useState } from 'react';

const PATIENTS = [
  { id: 1, name: 'Anu', dept: 'Cardio' },
  { id: 2, name: 'Ravi', dept: 'Neuro' },
  { id: 3, name: 'Meera', dept: 'Cardio' },
  { id: 4, name: 'Dev', dept: 'Ortho' },
];

const VISITS = [
  { visitId: 101, patientId: 1, fee: 500 },
  { visitId: 102, patientId: 1, fee: 700 },
  { visitId: 103, patientId: 3, fee: 450 },
];

export function SqlInteractiveDiagram() {
  const [joinType, setJoinType] = useState<'INNER' | 'LEFT'>('LEFT');
  const [deptFilter, setDeptFilter] = useState<string>('ALL');
  const [groupByDept, setGroupByDept] = useState(false);

  const joined = useMemo(() => {
    const rows: Array<{ name: string; dept: string; fee: number | null }> = [];
    for (const p of PATIENTS) {
      if (deptFilter !== 'ALL' && p.dept !== deptFilter) continue;
      const matches = VISITS.filter((v) => v.patientId === p.id);
      if (matches.length === 0) {
        if (joinType === 'LEFT') rows.push({ name: p.name, dept: p.dept, fee: null });
      } else {
        for (const m of matches) rows.push({ name: p.name, dept: p.dept, fee: m.fee });
      }
    }
    return rows;
  }, [joinType, deptFilter]);

  const grouped = useMemo(() => {
    const map = new Map<string, { count: number; totalFee: number }>();
    for (const r of joined) {
      const cur = map.get(r.dept) ?? { count: 0, totalFee: 0 };
      cur.count += r.fee === null ? 0 : 1;
      cur.totalFee += r.fee ?? 0;
      map.set(r.dept, cur);
    }
    return [...map.entries()].map(([dept, stats]) => ({ dept, ...stats }));
  }, [joined]);

  const sqlText = groupByDept
    ? `SELECT p.dept, COUNT(v.visit_id) AS visits, SUM(COALESCE(v.fee, 0)) AS total_fee\nFROM patients p ${joinType} JOIN visits v ON p.id = v.patient_id${
        deptFilter !== 'ALL' ? `\nWHERE p.dept = '${deptFilter}'` : ''
      }\nGROUP BY p.dept;`
    : `SELECT p.name, p.dept, v.fee\nFROM patients p ${joinType} JOIN visits v ON p.id = v.patient_id${
        deptFilter !== 'ALL' ? `\nWHERE p.dept = '${deptFilter}'` : ''
      };`;

  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        {(['LEFT', 'INNER'] as const).map((jt) => (
          <button
            key={jt}
            type="button"
            onClick={() => setJoinType(jt)}
            className={`rounded-lg border px-2.5 py-1 font-semibold ${
              joinType === jt
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                : 'border-slate-700 bg-space-950 text-slate-300'
            }`}
          >
            {jt} JOIN
          </button>
        ))}
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-space-950 px-2.5 py-1 text-white"
        >
          <option value="ALL">All Departments</option>
          <option value="Cardio">Cardio</option>
          <option value="Neuro">Neuro</option>
          <option value="Ortho">Ortho</option>
        </select>
        <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-space-950 px-2.5 py-1 text-slate-200">
          <input
            type="checkbox"
            checked={groupByDept}
            onChange={(e) => setGroupByDept(e.target.checked)}
            className="accent-violet-400"
          />
          GROUP BY dept
        </label>
      </div>

      <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#040714] p-3 font-mono text-[11px] text-cyan-200">
        {sqlText}
      </pre>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-space-950/80">
        {groupByDept ? (
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="bg-space-900 text-slate-400">
              <tr>
                <th className="px-3 py-2">dept</th>
                <th className="px-3 py-2">visits</th>
                <th className="px-3 py-2">total_fee</th>
              </tr>
            </thead>
            <tbody>
              {grouped.map((g) => (
                <tr key={g.dept} className="border-t border-slate-800/80 text-slate-100">
                  <td className="px-3 py-2">{g.dept}</td>
                  <td className="px-3 py-2 text-cyan-200">{g.count}</td>
                  <td className="px-3 py-2 text-emerald-300">{g.totalFee}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="bg-space-900 text-slate-400">
              <tr>
                <th className="px-3 py-2">name</th>
                <th className="px-3 py-2">dept</th>
                <th className="px-3 py-2">fee</th>
              </tr>
            </thead>
            <tbody>
              {joined.map((r, i) => (
                <tr key={`${r.name}-${i}`} className="border-t border-slate-800/80 text-slate-100">
                  <td className="px-3 py-2">{r.name}</td>
                  <td className="px-3 py-2">{r.dept}</td>
                  <td className={`px-3 py-2 ${r.fee === null ? 'text-amber-300' : 'text-emerald-300'}`}>
                    {r.fee === null ? 'NULL (no visit)' : r.fee}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="text-[11px] text-slate-400">
        {joinType === 'LEFT'
          ? 'LEFT JOIN preserves Ravi & Dev with NULL fee so zero-visit patients are visible.'
          : 'INNER JOIN keeps only patients who have matching visit rows.'}
      </p>
    </div>
  );
}
