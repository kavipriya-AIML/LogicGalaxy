import initSqlJs, { type SqlJsStatic } from 'sql.js';

let sqlPromise: Promise<SqlJsStatic> | null = null;

async function getSql(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: () => '/sql-wasm.wasm',
    });
  }
  return sqlPromise;
}

const FORBIDDEN_SQL =
  /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|ATTACH|DETACH|PRAGMA|REPLACE|VACUUM|REINDEX|BEGIN|COMMIT|ROLLBACK)\b/i;

export interface BrowserSqlResult {
  success: boolean;
  columns: string[];
  rows: unknown[][];
  error?: string;
}

export async function executeReadOnlySql(schemaSql: string, query: string): Promise<BrowserSqlResult> {
  const cleaned = query
    .replace(/--[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .trim()
    .replace(/;+$/, '')
    .trim();

  if (!cleaned) {
    return { success: false, columns: [], rows: [], error: 'SQL query is empty.' };
  }
  if (cleaned.includes(';')) {
    return { success: false, columns: [], rows: [], error: 'Only a single SELECT query is allowed per run.' };
  }
  if (!/^(SELECT|WITH)\b/i.test(cleaned)) {
    return { success: false, columns: [], rows: [], error: 'Only read-only SELECT (or WITH) queries are allowed.' };
  }
  if (FORBIDDEN_SQL.test(cleaned)) {
    return { success: false, columns: [], rows: [], error: 'Write or DDL statements are blocked.' };
  }

  const SQL = await getSql();
  const db = new SQL.Database();
  try {
    db.run(schemaSql);
    const res = db.exec(cleaned);
    if (res.length === 0) {
      return { success: true, columns: [], rows: [] };
    }
    return {
      success: true,
      columns: res[0].columns,
      rows: res[0].values.slice(0, 200),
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
