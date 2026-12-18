"use client";

import React from "react";
import { Terminal, Table, AlertCircle, Trash2, X } from "lucide-react";
import type { PanelTab, SqlStatementResult, TerminalEntry } from "./types";

interface BottomPanelProps {
  activeTab: PanelTab;
  terminalEntries: TerminalEntry[];
  sqlResults: SqlStatementResult[];
  sqlError: string | null;
  onSelectTab: (tab: PanelTab) => void;
  onClearTerminal: () => void;
  onClosePanel: () => void;
}

export function BottomPanel({
  activeTab,
  terminalEntries,
  sqlResults,
  sqlError,
  onSelectTab,
  onClearTerminal,
  onClosePanel,
}: BottomPanelProps) {
  const errorEntries = terminalEntries.filter((e) => e.isError);
  const problemCount = errorEntries.length + (sqlError ? 1 : 0);

  return (
    <section
      className="h-[220px] flex flex-col shrink-0 vsc-floating-card"
      style={{ backgroundColor: "var(--vsc-panel)" }}
    >
      {/* Panel Header */}
      <div
        className="h-[34px] flex items-center justify-between px-3 border-b select-none shrink-0"
        style={{ borderColor: "var(--vsc-border)" }}
      >
        <div className="flex items-center gap-5 text-[11px] uppercase tracking-wider font-medium">
          <button
            onClick={() => onSelectTab("problems")}
            className={`flex items-center gap-1.5 py-2 border-b-2 cursor-pointer ${
              activeTab === "problems"
                ? "border-[var(--vsc-focus-border)] text-[var(--vsc-text-bright)]"
                : "border-transparent text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)]"
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Problems</span>
            {problemCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#0078d4] text-white">
                {problemCount}
              </span>
            )}
          </button>

          <button
            onClick={() => onSelectTab("terminal")}
            className={`flex items-center gap-1.5 py-2 border-b-2 cursor-pointer ${
              activeTab === "terminal"
                ? "border-[var(--vsc-focus-border)] text-[var(--vsc-text-bright)]"
                : "border-transparent text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)]"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Terminal / Output</span>
          </button>

          <button
            onClick={() => onSelectTab("results")}
            className={`flex items-center gap-1.5 py-2 border-b-2 cursor-pointer ${
              activeTab === "results"
                ? "border-[var(--vsc-focus-border)] text-[var(--vsc-text-bright)]"
                : "border-transparent text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)]"
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Query Results</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          {activeTab === "terminal" && (
            <button
              onClick={onClearTerminal}
              title="Clear Output"
              className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={onClosePanel}
            title="Close Panel"
            className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Panel Body */}
      <div className="flex-1 overflow-auto p-3 font-mono text-xs">
        {activeTab === "problems" && (
          <div className="space-y-2">
            {problemCount === 0 ? (
              <div className="text-[var(--vsc-text-muted)]">
                No problems have been detected in the workspace.
              </div>
            ) : (
              <>
                {sqlError && (
                  <div className="text-red-400 whitespace-pre-wrap">
                    [MySQL] {sqlError}
                  </div>
                )}
                {errorEntries.map((err) => (
                  <div key={err.id} className="text-red-400 whitespace-pre-wrap">
                    [{err.timestamp} • {err.source}] {err.text}
                  </div>
                ))}
              </>
            )}
          </div>
        )}

        {activeTab === "terminal" && (
          <div className="space-y-2">
            {terminalEntries.length === 0 ? (
              <div className="text-[var(--vsc-text-muted)]">
                Ready. Click <strong>Run</strong> or press{" "}
                <strong>Ctrl+Enter</strong> to execute Python or MySQL.
              </div>
            ) : (
              terminalEntries.map((entry) => (
                <div key={entry.id} className="whitespace-pre-wrap break-words">
                  <span className="text-[var(--vsc-text-muted)] mr-2">
                    [{entry.timestamp} • {entry.source}]
                  </span>
                  <span
                    className={
                      entry.isError ? "text-red-400" : "text-[var(--vsc-text)]"
                    }
                  >
                    {entry.text}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "results" && (
          <div className="space-y-4">
            {sqlError && (
              <div className="p-2.5 rounded border border-red-500/40 bg-red-500/10 text-red-400 whitespace-pre-wrap">
                {sqlError}
              </div>
            )}
            {sqlResults.length === 0 && !sqlError && (
              <div className="text-[var(--vsc-text-muted)]">
                Run a <code>.sql</code> file to inspect MySQL query results here.
              </div>
            )}
            {sqlResults.map((res, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="text-[11px] text-[var(--vsc-text-muted)] flex items-center justify-between">
                  <span className="truncate max-w-[75%]">{res.statement}</span>
                  <span>
                    {res.columns.length > 0
                      ? `${res.rows.length} row(s)`
                      : res.message || `${res.affected_rows} row(s) affected`}
                  </span>
                </div>

                {res.columns.length > 0 && (
                  <div className="overflow-x-auto border border-[var(--vsc-border)] rounded">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[var(--vsc-hover)] border-b border-[var(--vsc-border)]">
                          {res.columns.map((col) => (
                            <th key={col} className="px-2.5 py-1.5 font-semibold">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {res.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="border-b border-[var(--vsc-border)] last:border-none hover:bg-[var(--vsc-hover)]"
                          >
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-2.5 py-1">
                                {cell === null ? (
                                  <span className="italic text-[var(--vsc-text-muted)]">
                                    NULL
                                  </span>
                                ) : (
                                  String(cell)
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
