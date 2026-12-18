export type ActivityView =
  | "explorer"
  | "search"
  | "lessons"
  | "run"
  | "database"
  | "settings";

export type PanelTab = "problems" | "output" | "terminal" | "results";
export type RunnerMode = "auto" | "browser" | "cloud";

export interface SqlStatementResult {
  statement: string;
  columns: string[];
  rows: unknown[][];
  affected_rows: number;
  message?: string;
}

export interface SqlExecuteResponse {
  ok: boolean;
  results: SqlStatementResult[];
  duration_ms: number;
  error?: string;
}

export interface DbTableSchema {
  table: string;
  columns: { name: string; type: string; key: string; nullable: string }[];
}

export interface TerminalEntry {
  id: string;
  timestamp: string;
  source: "python-wasm" | "python-cloud" | "mysql" | "shell" | "system";
  text: string;
  isError?: boolean;
}
