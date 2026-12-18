"use client";

import React, { useState } from "react";
import {
  Terminal,
  Table,
  AlertCircle,
  FileOutput,
  Trash2,
  X,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import type { PanelTab, SqlStatementResult, TerminalEntry } from "./types";

interface BottomPanelProps {
  height: number;
  maximized: boolean;
  activeTab: PanelTab;
  terminalEntries: TerminalEntry[];
  sqlResults: SqlStatementResult[];
  sqlError: string | null;
  onSelectTab: (tab: PanelTab) => void;
  onClearTerminal: () => void;
  onToggleMaximize: () => void;
  onClosePanel: () => void;
  onTerminalCommand: (cmd: string) => void;
}

export function BottomPanel({
  height,
  maximized,
  activeTab,
  terminalEntries,
  sqlResults,
  sqlError,
  onSelectTab,
  onClearTerminal,
  onToggleMaximize,
  onClosePanel,
  onTerminalCommand,
}: BottomPanelProps) {
  const [cmdInput, setCmdInput] = useState("");
  const errorEntries = terminalEntries.filter((e) => e.isError);
  const problemCount = errorEntries.length + (sqlError ? 1 : 0);

  const handleCmdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cmdInput.trim();
    if (!trimmed) return;
    onTerminalCommand(trimmed);
    setCmdInput("");
  };

  return (
    <section
      className="flex flex-col shrink-0 vsc-floating-card max-h-[65vh]"
      style={{
        backgroundColor: "var(--vsc-panel)",
        height: maximized ? "100%" : `${height}px`,
      }}
    >
      {/* Panel Header */}
      <div
        className="h-[34px] flex items-center justify-between px-3 border-b select-none shrink-0"
        style={{ borderColor: "var(--vsc-border)" }}
      >
        <div className="flex items-center gap-4 sm:gap-5 text-[11px] uppercase tracking-wider font-semibold overflow-x-auto">
          <button
            onClick={() => onSelectTab("problems")}
            className={`flex items-center gap-1.5 py-2 border-b-2 cursor-pointer shrink-0 ${
              activeTab === "problems"
                ? "border-[var(--vsc-focus-border)] text-[var(--vsc-text-bright)]"
                : "border-transparent text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)]"
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Problems</span>
            {problemCount > 0 && (
              <span className="px-1.5 rounded-full text-[10px] bg-[#0078d4] text-white">
                {problemCount}
              </span>
            )}
          </button>

          <button
            onClick={() => onSelectTab("output")}
            className={`flex items-center gap-1.5 py-2 border-b-2 cursor-pointer shrink-0 ${
              activeTab === "output"
                ? "border-[var(--vsc-focus-border)] text-[var(--vsc-text-bright)]"
                : "border-transparent text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)]"
            }`}
          >
            <FileOutput className="w-3.5 h-3.5" />
            <span>Output</span>
          </button>

          <button
            onClick={() => onSelectTab("terminal")}
            className={`flex items-center gap-1.5 py-2 border-b-2 cursor-pointer shrink-0 ${
              activeTab === "terminal"
                ? "border-[var(--vsc-focus-border)] text-[var(--vsc-text-bright)]"
                : "border-transparent text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)]"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Terminal</span>
          </button>

          <button
            onClick={() => onSelectTab("results")}
            className={`flex items-center gap-1.5 py-2 border-b-2 cursor-pointer shrink-0 ${
              activeTab === "results"
                ? "border-[var(--vsc-focus-border)] text-[var(--vsc-text-bright)]"
                : "border-transparent text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)]"
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Query Results</span>
          </button>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          {(activeTab === "terminal" || activeTab === "output") && (
            <button
              onClick={onClearTerminal}
              title="Clear Terminal"
              className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={onToggleMaximize}
            title={maximized ? "Restore Panel Size" : "Maximize Panel Size"}
            className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer"
          >
            {maximized ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            onClick={onClosePanel}
            title="Close Panel (Ctrl+J)"
            className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Panel Body */}
      <div className="flex-1 overflow-auto p-3 font-mono text-xs flex flex-col justify-between">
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

        {(activeTab === "terminal" || activeTab === "output") && (
          <>
            <div className="space-y-1.5 pb-2">
              {terminalEntries.length === 0 ? (
                <div className="text-[var(--vsc-text-muted)]">
                  PySQL Web Terminal ready. Press <strong>Ctrl+Enter</strong> to
                  run your active file, or type <code>help</code> below.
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

            {activeTab === "terminal" && (
              <form
                onSubmit={handleCmdSubmit}
                className="flex items-center gap-2 pt-1.5 border-t border-[var(--vsc-border)] shrink-0"
              >
                <span className="text-[#4ec9b0] shrink-0">
                  pysql@web:~/workspace$
                </span>
                <input
                  type="text"
                  value={cmdInput}
                  onChange={(e) => setCmdInput(e.target.value)}
                  placeholder="help | ls | cat <file> | python <file.py> | sql <query> | clear"
                  className="flex-1 bg-transparent outline-none text-[var(--vsc-text-bright)] placeholder:text-[var(--vsc-text-muted)]"
                />
              </form>
            )}
          </>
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
