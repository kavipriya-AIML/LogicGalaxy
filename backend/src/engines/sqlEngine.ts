import initSqlJs, { type SqlJsStatic } from 'sql.js';
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

function resolveWasmPath(): string {
  const require = createRequire(import.meta.url);
  const candidates = [
    path.resolve(process.cwd(), 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm'),
    path.resolve(process.cwd(), '..', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm'),
    path.resolve(process.cwd(), 'public', 'sql-wasm.wasm'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return require.resolve('sql.js/dist/sql-wasm.wasm');
}

async function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    const wasmPath = resolveWasmPath();
    sqlJsPromise = initSqlJs({
      locateFile: () => wasmPath,
    });
  }
  return sqlJsPromise;
}

const FORBIDDEN_SQL_PATTERN =
  /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|ATTACH|DETACH|PRAGMA|REPLACE|VACUUM|REINDEX|BEGIN|COMMIT|ROLLBACK)\b/i;

export function validateReadOnlySql(query: string): { valid: boolean; cleaned: string; reason?: string } {
  const stripped = query
    .replace(/--[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim()
    .replace(/;+$/, '')
    .trim();

  if (!stripped) {
    return { valid: false, cleaned: '', reason: 'SQL query is empty.' };
  }
  if (stripped.includes(';')) {
    return { valid: false, cleaned: '', reason: 'Only a single SELECT query is permitted per execution.' };
  }
  if (!/^(SELECT|WITH)\b/i.test(stripped)) {
    return { valid: false, cleaned: '', reason: 'Only read-only SELECT (or WITH ... SELECT) queries are permitted.' };
  }
  if (FORBIDDEN_SQL_PATTERN.test(stripped)) {
    return { valid: false, cleaned: '', reason: 'Write or schema-modifying SQL statements are blocked in the sandbox.' };
  }
  return { valid: true, cleaned: stripped };
}

export interface SqlExecutionResult {
  success: boolean;
  columns: string[];
  rows: unknown[][];
  error?: string;
}

export async function executeReadOnlySql(schemaSql: string, studentQuery: string): Promise<SqlExecutionResult> {
  const check = validateReadOnlySql(studentQuery);
  if (!check.valid) {
    return { success: false, columns: [], rows: [], error: check.reason };
  }

  const SQL = await getSqlJs();
  const db = new SQL.Database();
  try {
    db.run(schemaSql);
    const res = db.exec(check.cleaned);
    if (res.length === 0) {
      return { success: true, columns: [], rows: [] };
    }
    const first = res[0];
    return {
      success: true,
      columns: first.columns,
      rows: first.values.slice(0, 200),
    };
  } catch (err) {
    return {
      success: false,
      columns: [],
      rows: [],
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    db.close();
  }
}
