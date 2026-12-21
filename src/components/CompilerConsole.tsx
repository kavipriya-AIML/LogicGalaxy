import { useState } from 'react';
import { Terminal, AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import type { TraceStep } from '@shared/pythonEngine';
import type { RunMissionResult } from '../services/dataService';

export interface CompilerTestResult {
  id: string;
  label: string;
  passed: boolean;
  summary: string;
  errorLine?: number;
}

type ConsoleTab = 'output' | 'errors' | 'tests' | 'steps';

export function CompilerConsole({
  result,
  running = false,
  language,
  errorLine,
  testResults,
  steps,
  activeStepIndex,
  onSelectStep,
  title = 'Compiler console',
}: {
  result: RunMissionResult | null;
  running?: boolean;
  language: string;
  errorLine?: number;
  testResults?: CompilerTestResult[];
  steps?: TraceStep[];
  activeStepIndex?: number;
  onSelectStep?: (idx: number) => void;
  title?: string;
}) {
  const [showSyntax, setShowSyntax] = useState(false);
  const [activeTab, setActiveTab] = useState<ConsoleTab>('output');

  const error =
    result && (!result.success || !result.supported)
      ? result.error || result.unsupportedReason || 'Execution failed.'
      : null;
  const line = errorLine ?? result?.errorLine;
  const state = running ? 'Running' : error ? 'Error' : result ? 'Finished' : 'Ready';
  const isPython = language === 'python';
  const traceSteps = steps ?? result?.steps ?? [];

  const tabs: Array<{ id: ConsoleTab; label: string; badge?: number | string }> = [
    { id: 'output', label: 'Output' },
    { id: 'errors', label: 'Errors', badge: error ? 1 : 0 },
    { id: 'tests', label: 'Test Results', badge: testResults ? `${testResults.filter((t) => t.passed).length}/${testResults.length}` : undefined },
    { id: 'steps', label: 'Execution Steps', badge: traceSteps.length || undefined },
  ];

  return (
    <section
      className="overflow-hidden rounded-2xl border border-slate-700 bg-[#080e1c] shadow-lg"
      aria-label={title}
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/70 bg-[#111c30] px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
          <Terminal className="h-4 w-4 text-cyan-300" />
          <span>{title}</span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium uppercase text-cyan-300">
            {isPython ? 'Restricted Python' : 'Read-Only SQL'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSyntax((s) => !s)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-space-950/70 px-2 py-1 text-[11px] font-medium text-slate-300 hover:border-cyan-400/50 hover:text-white"
          >
            <Info className="h-3.5 w-3.5 text-cyan-300" />
            <span>{showSyntax ? 'Hide Syntax' : 'Supported Syntax'}</span>
          </button>
          <span
            role="status"
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
              error
                ? 'bg-rose-500/15 text-rose-300'
                : result
                ? 'bg-emerald-500/15 text-emerald-300'
                : running
                ? 'bg-cyan-500/15 text-cyan-200'
                : 'bg-slate-700/60 text-slate-300'
            }`}
          >
            {state}
          </span>
        </div>
      </header>

      {/* Console Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-800 bg-[#0c1528] px-3 py-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:bg-space-800 hover:text-white'
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== 0 && (
              <span
                className={`rounded-full px-1.5 py-0 text-[10px] ${
                  tab.id === 'errors'
                    ? 'bg-rose-500/30 text-rose-200'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {showSyntax && (
        <div className="border-b border-slate-800 bg-[#0b1426] px-4 py-3 text-xs text-slate-300">
          {isPython ? (
            <div className="space-y-1">
              <p>
                <strong className="text-cyan-300">Supported Python subset:</strong> variables, numbers/strings/booleans/<code className="text-slate-200">None</code>, lists &amp; dicts, list comprehensions, <code className="text-slate-200">if/elif/else</code>, <code className="text-slate-200">for/while</code>, <code className="text-slate-200">def/return</code>, <code className="text-slate-200">try/except</code>, core builtins, and Robot Lab commands (<code className="text-slate-200">robot.move(), turn_left(), turn_right(), pick(), drop(), scan()</code>).
              </p>
              <p className="text-amber-300/90">
                <strong>Not supported (honestly rejected):</strong> <code className="text-amber-200">import</code>, <code className="text-amber-200">class</code>, <code className="text-amber-200">async/await</code>, <code className="text-amber-200">lambda</code>, <code className="text-amber-200">with</code>, decorators, and file/network I/O.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p>
                <strong className="text-violet-300">Supported SQL (in-memory SQLite):</strong> read-only <code className="text-slate-200">SELECT</code> / <code className="text-slate-200">WITH</code> queries, <code className="text-slate-200">WHERE</code>, <code className="text-slate-200">IS NULL</code>, <code className="text-slate-200">GROUP BY</code>, <code className="text-slate-200">HAVING</code>, <code className="text-slate-200">ORDER BY</code>, <code className="text-slate-200">LIMIT</code>, and <code className="text-slate-200">JOIN</code>.
              </p>
              <p className="text-amber-300/90">
                <strong>Blocked for safety:</strong> multi-statement queries and write/schema commands (<code className="text-amber-200">INSERT, UPDATE, DELETE, DROP, ALTER, CREATE, PRAGMA</code>).
              </p>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3 p-4" aria-live="polite">
        {activeTab === 'output' && (
          <>
            {result?.success && language === 'sql' && result.columns?.length ? (
              <div className="overflow-x-auto rounded-lg border border-slate-700">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="bg-slate-800 text-cyan-200">
                    <tr>
                      {result.columns.map((c, i) => (
                        <th key={i} className="px-3 py-2">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(result.rows ?? []).map((row, i) => (
                      <tr key={i} className="border-t border-slate-800">
                        {row.map((cell, j) => (
                          <td key={j} className="px-3 py-2 text-slate-200">
                            {cell == null ? 'NULL' : String(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <pre className="min-h-[92px] max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-[#050914] p-3 font-mono text-xs leading-6 text-cyan-100">
                {running
                  ? 'Executing…'
                  : !result
                  ? 'Press Run Code to execute and see output here.'
                  : result.output || (error ? '(No program output)' : '(No output printed)')}
              </pre>
            )}
            {result?.success && !error && (
              <p className="flex items-center gap-1.5 text-xs text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Execution completed cleanly
              </p>
            )}
          </>
        )}

        {activeTab === 'errors' && (
          error ? (
            <div className="flex gap-2 rounded-lg border border-rose-500/35 bg-rose-950/30 p-3 text-rose-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold">
                  {result?.supported === false ? 'Unsupported syntax' : 'Execution error'}
                  {line ? ` · Line ${line}` : ''}
                </p>
                <pre className="mt-1 whitespace-pre-wrap break-words font-mono text-xs">
                  {error}
                </pre>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-800 bg-[#050914] px-3 py-4 text-center font-mono text-xs text-slate-500">
              {running ? 'Checking for errors…' : 'No errors reported.'}
            </div>
          )
        )}

        {activeTab === 'tests' && (
          testResults && testResults.length > 0 ? (
            <div className="space-y-2">
              {testResults.map((t) => (
                <div
                  key={t.id}
                  className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                    t.passed
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-100'
                  }`}
                >
                  {t.passed ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                  )}
                  <div>
                    <div className="font-bold">
                      {t.label}
                      {t.errorLine ? ` · Line ${t.errorLine}` : ''}
                    </div>
                    <p className="mt-0.5 text-[11px] opacity-90">{t.summary}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-slate-800 bg-[#050914] px-3 py-4 text-center text-xs text-slate-500">
              Submit your mission to run server-side &amp; hidden test scenarios.
            </div>
          )
        )}

        {activeTab === 'steps' && (
          traceSteps.length > 0 ? (
            <div className="max-h-56 space-y-1 overflow-y-auto pr-1 font-mono text-[11px]">
              {traceSteps.map((s, idx) => (
                <button
                  key={`${s.step}-${idx}`}
                  type="button"
                  onClick={() => onSelectStep?.(idx)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left transition ${
                    activeStepIndex === idx
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : 'border-slate-800 bg-[#050914] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span className="truncate">
                    <span className="text-cyan-400">#{s.step} L{s.line}</span> · {s.description}
                  </span>
                  <span className="shrink-0 text-[10px] uppercase text-slate-500">{s.event}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-slate-800 bg-[#050914] px-3 py-4 text-center text-xs text-slate-500">
              Run supported Python code to inspect step-by-step execution trace.
            </div>
          )
        )}
      </div>
    </section>
  );
}
