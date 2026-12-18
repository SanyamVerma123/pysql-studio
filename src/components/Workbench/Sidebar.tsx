"use client";

import React, { useMemo, useState } from "react";
import type { WorkspaceFile, LessonItem } from "@/data/lessons";
import { VSCODE_THEMES, type ThemeId } from "@/lib/themes";
import type { ActivityView, DbTableSchema, RunnerMode, TerminalEntry } from "./types";

interface SidebarProps {
  width: number;
  isMobile: boolean;
  themeId: ThemeId;
  activeView: ActivityView;
  files: WorkspaceFile[];
  activeFile: WorkspaceFile | null;
  activeTabId: string;
  lessons: LessonItem[];
  dbSchema: DbTableSchema[];
  dbLoading: boolean;
  apiUrl: string;
  runnerMode: RunnerMode;
  terminalEntries: TerminalEntry[];
  onSelectFile: (name: string) => void;
  onCreateFile: (name: string) => void;
  onDeleteFile: (name: string) => void;
  onResetWorkspace: () => void;
  onLoadLesson: (lesson: LessonItem) => void;
  onRefreshSchema: () => void;
  onResetDb: () => void;
  onSaveApiUrl: (url: string) => void;
  onChangeRunnerMode: (mode: RunnerMode) => void;
  onSelectTheme: (id: ThemeId) => void;
  onCloseMobileSidebar: () => void;
  onRun: () => void;
  onJumpToLine: (line: number) => void;
  onQuickQueryTable: (table: string) => void;
}

function FileIcon({ name }: { name: string }) {
  if (name.endsWith(".py")) {
    return <span className="codicon codicon-symbol-method text-[#3794ff] text-[14px] shrink-0" />;
  }
  if (name.endsWith(".sql")) {
    return <span className="codicon codicon-database text-[#e3b341] text-[14px] shrink-0" />;
  }
  return <span className="codicon codicon-file text-[#8b949e] text-[14px] shrink-0" />;
}

export function Sidebar({
  width,
  isMobile,
  themeId,
  activeView,
  files,
  activeFile,
  activeTabId,
  lessons,
  dbSchema,
  dbLoading,
  apiUrl,
  runnerMode,
  terminalEntries,
  onSelectFile,
  onCreateFile,
  onDeleteFile,
  onResetWorkspace,
  onLoadLesson,
  onRefreshSchema,
  onResetDb,
  onSaveApiUrl,
  onChangeRunnerMode,
  onSelectTheme,
  onCloseMobileSidebar,
  onRun,
  onJumpToLine,
  onQuickQueryTable,
}: SidebarProps) {
  const [newFileName, setNewFileName] = useState("");
  const [creating, setCreating] = useState(false);
  const [apiInput, setApiInput] = useState(apiUrl);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({});

  // Explorer accordion states matching vscode.dev
  const [wsExpanded, setWsExpanded] = useState(true);
  const [outlineExpanded, setOutlineExpanded] = useState(false);
  const [timelineExpanded, setTimelineExpanded] = useState(false);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFileName.trim();
    if (!trimmed) return;
    onCreateFile(trimmed);
    setNewFileName("");
    setCreating(false);
  };

  const toggleTable = (table: string) => {
    setExpandedTables((prev) => ({ ...prev, [table]: !prev[table] }));
  };

  // Simple Outline symbol extractor for Python & SQL
  const outlineSymbols = useMemo(() => {
    if (!activeFile) return [];
    const lines = activeFile.content.split("\n");
    const symbols: { label: string; line: number; kind: string }[] = [];
    lines.forEach((line, idx) => {
      const pyMatch = line.match(/^\s*(def|class)\s+([A-Za-z_][A-Za-z0-9_]*)/);
      if (pyMatch) {
        symbols.push({ label: pyMatch[2], line: idx + 1, kind: pyMatch[1] });
      }
      const sqlMatch = line.match(
        /^\s*(CREATE\s+(?:DATABASE|TABLE)|ALTER\s+TABLE|SELECT\s+.*?FROM)\s+([A-Za-z_][A-Za-z0-9_]*)/i
      );
      if (sqlMatch) {
        symbols.push({
          label: `${sqlMatch[1].split(/\s+/)[0].toUpperCase()} ${sqlMatch[2]}`,
          line: idx + 1,
          kind: "sql",
        });
      }
    });
    return symbols;
  }, [activeFile]);

  // Search matches across workspace files
  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches: { file: string; line: number; preview: string }[] = [];
    for (const file of files) {
      if (file.isBinary) continue;
      file.content.split("\n").forEach((text, i) => {
        if (text.toLowerCase().includes(q)) {
          matches.push({ file: file.name, line: i + 1, preview: text.trim() });
        }
      });
    }
    return matches.slice(0, 40);
  }, [files, searchQuery]);

  const categories = Array.from(new Set(lessons.map((l) => l.category)));

  return (
    <aside
      className={`flex flex-col select-none shrink-0 vsc-floating-card ${
        isMobile ? "h-full w-[280px] max-w-[82vw] shadow-2xl" : ""
      }`}
      style={{
        backgroundColor: "var(--vsc-sidebar)",
        width: isMobile ? undefined : `${width}px`,
      }}
    >
      {/* Header */}
      <div className="h-[35px] px-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[var(--vsc-text-muted)] shrink-0">
        <span>
          {activeView === "explorer" && "Explorer"}
          {activeView === "search" && "Search"}
          {activeView === "lessons" && "Class 12 Lessons"}
          {activeView === "run" && "Run and Debug"}
          {activeView === "database" && "MySQL Explorer"}
          {activeView === "settings" && "Settings"}
        </span>
        <div className="flex items-center gap-0.5">
          {activeView === "explorer" && (
            <>
              <button
                onClick={() => setCreating((v) => !v)}
                title="New File..."
                className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text)] cursor-pointer"
              >
                <span className="codicon codicon-new-file text-[14px]" />
              </button>
              <button
                onClick={onResetWorkspace}
                title="Refresh / Reset Explorer"
                className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text)] cursor-pointer"
              >
                <span className="codicon codicon-refresh text-[14px]" />
              </button>
            </>
          )}
          {activeView === "database" && (
            <button
              onClick={onRefreshSchema}
              title="Refresh Schema"
              className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text)] cursor-pointer"
            >
              <span
                className={`codicon codicon-refresh text-[14px] ${
                  dbLoading ? "animate-spin" : ""
                }`}
              />
            </button>
          )}
          {isMobile && (
            <button
              onClick={onCloseMobileSidebar}
              title="Close Sidebar"
              className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text)] cursor-pointer"
            >
              <span className="codicon codicon-close text-[14px]" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden text-xs">
        {activeView === "explorer" && (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Section 1: Workspace */}
            <button
              onClick={() => setWsExpanded((v) => !v)}
              className="h-[22px] px-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide hover:bg-[var(--vsc-hover)] cursor-pointer shrink-0"
            >
              <span
                className={`codicon ${
                  wsExpanded ? "codicon-chevron-down" : "codicon-chevron-right"
                } text-[14px] shrink-0`}
              />
              <span>PYSQL-WORKSPACE</span>
            </button>

            {wsExpanded && (
              <div className="flex-1 overflow-y-auto px-1 py-1">
                {creating && (
                  <form onSubmit={handleCreateSubmit} className="px-2 py-1">
                    <input
                      autoFocus
                      type="text"
                      value={newFileName}
                      onChange={(e) => setNewFileName(e.target.value)}
                      placeholder="e.g. test.py or data.txt"
                      className="w-full px-2 py-1 rounded text-xs bg-[var(--vsc-editor)] border border-[var(--vsc-focus-border)] text-[var(--vsc-text)] outline-none"
                    />
                  </form>
                )}
                {files.map((file) => {
                  const active = activeTabId === file.name;
                  return (
                    <div
                      key={file.name}
                      onClick={() => onSelectFile(file.name)}
                      className={`group flex items-center justify-between px-3 py-1 rounded cursor-pointer ${
                        active
                          ? "bg-[var(--vsc-selection)] text-[var(--vsc-text-bright)]"
                          : "hover:bg-[var(--vsc-hover)] text-[var(--vsc-text)]"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileIcon name={file.name} />
                        <span className="truncate">{file.name}</span>
                      </div>
                      {files.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteFile(file.name);
                          }}
                          title="Delete File"
                          className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:text-red-400 cursor-pointer"
                        >
                          <span className="codicon codicon-trash text-[13px]" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Section 2: Outline */}
            <div className="border-t border-[var(--vsc-border)] shrink-0">
              <button
                onClick={() => setOutlineExpanded((v) => !v)}
                className="w-full h-[24px] px-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide hover:bg-[var(--vsc-hover)] cursor-pointer"
              >
                <span
                  className={`codicon ${
                    outlineExpanded
                      ? "codicon-chevron-down"
                      : "codicon-chevron-right"
                  } text-[14px] shrink-0`}
                />
                <span>OUTLINE</span>
              </button>
              {outlineExpanded && (
                <div className="max-h-36 overflow-y-auto px-3 py-1 space-y-1 text-[11px]">
                  {outlineSymbols.length === 0 ? (
                    <div className="text-[var(--vsc-text-muted)] py-1">
                      No symbols found in active file.
                    </div>
                  ) : (
                    outlineSymbols.map((sym, i) => (
                      <button
                        key={i}
                        onClick={() => onJumpToLine(sym.line)}
                        className="w-full flex items-center justify-between text-[var(--vsc-text)] hover:bg-[var(--vsc-hover)] px-1 py-0.5 rounded cursor-pointer"
                      >
                        <span className="truncate">{sym.label}</span>
                        <span className="text-[var(--vsc-text-muted)] ml-2">
                          :{sym.line}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Section 3: Timeline */}
            <div className="border-t border-[var(--vsc-border)] shrink-0">
              <button
                onClick={() => setTimelineExpanded((v) => !v)}
                className="w-full h-[24px] px-1 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide hover:bg-[var(--vsc-hover)] cursor-pointer"
              >
                <span
                  className={`codicon ${
                    timelineExpanded
                      ? "codicon-chevron-down"
                      : "codicon-chevron-right"
                  } text-[14px] shrink-0`}
                />
                <span>TIMELINE</span>
              </button>
              {timelineExpanded && (
                <div className="max-h-36 overflow-y-auto px-3 py-1 space-y-1 text-[11px]">
                  {terminalEntries.length === 0 ? (
                    <div className="text-[var(--vsc-text-muted)] py-1">
                      No runs recorded yet.
                    </div>
                  ) : (
                    terminalEntries
                      .slice(-5)
                      .reverse()
                      .map((entry) => (
                        <div
                          key={entry.id}
                          className="truncate text-[var(--vsc-text-muted)]"
                        >
                          {entry.timestamp} — {entry.source}
                        </div>
                      ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {activeView === "search" && (
          <div className="p-2 space-y-2 overflow-y-auto flex-1">
            <input
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search in workspace files..."
              className="w-full px-2.5 py-1.5 rounded bg-[var(--vsc-editor)] border border-[var(--vsc-border)] focus:border-[var(--vsc-focus-border)] text-[var(--vsc-text)] outline-none"
            />
            {searchQuery.trim() && (
              <div className="space-y-1">
                <div className="text-[11px] text-[var(--vsc-text-muted)]">
                  {searchMatches.length} result(s)
                </div>
                {searchMatches.map((m, i) => (
                  <button
                    key={i}
                    onClick={() => onSelectFile(m.file)}
                    className="w-full text-left px-2 py-1 rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
                  >
                    <div className="font-medium text-[var(--vsc-link)]">
                      {m.file}:{m.line}
                    </div>
                    <div className="truncate text-[11px] text-[var(--vsc-text-muted)]">
                      {m.preview}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {activeView === "lessons" && (
          <div className="space-y-3 px-2 py-1 overflow-y-auto flex-1">
            {categories.map((cat) => (
              <div key={cat}>
                <div className="px-1 py-1 text-[11px] font-semibold text-[var(--vsc-link)]">
                  {cat}
                </div>
                <div className="space-y-1">
                  {lessons
                    .filter((l) => l.category === cat)
                    .map((lesson) => (
                      <button
                        key={lesson.id}
                        onClick={() => onLoadLesson(lesson)}
                        className="w-full text-left px-2 py-2 rounded hover:bg-[var(--vsc-hover)] transition-colors cursor-pointer"
                      >
                        <div className="font-medium text-[var(--vsc-text-bright)] leading-snug">
                          {lesson.title}
                        </div>
                        <div className="text-[11px] text-[var(--vsc-text-muted)] mt-0.5 leading-snug">
                          {lesson.description}
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeView === "run" && (
          <div className="p-3 space-y-3 overflow-y-auto flex-1">
            <button
              onClick={onRun}
              className="w-full h-[28px] rounded-[4px] text-xs font-medium text-white flex items-center justify-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: "var(--vsc-button)" }}
            >
              <span className="codicon codicon-play text-[13px]" />
              <span>Run Active File</span>
            </button>
            <div className="text-[11px] text-[var(--vsc-text-muted)] leading-relaxed">
              • <strong>.py</strong> files run in-browser via Pyodide WASM (including{" "}
              <code>.txt</code>, <code>.csv</code>, <code>.dat</code> file handling).
              <br />• <strong>.sql</strong> &amp; <code>mysql.connector</code> scripts run via your Cloud API.
            </div>
          </div>
        )}

        {activeView === "database" && (
          <div className="px-2 py-1 space-y-2 overflow-y-auto flex-1">
            <button
              onClick={onResetDb}
              className="w-full h-[28px] px-2 rounded text-xs font-medium text-white bg-[#0078d4] hover:bg-[#106ebe] transition-colors cursor-pointer"
            >
              Reset Sandbox Tables
            </button>

            {dbSchema.length === 0 ? (
              <p className="text-[11px] text-[var(--vsc-text-muted)] py-2 leading-relaxed">
                No tables loaded yet. Connect your TiDB Cloud MySQL database (see
                Settings) or run <code>practice.sql</code>.
              </p>
            ) : (
              <div className="space-y-1">
                {dbSchema.map((tbl) => {
                  const open = !!expandedTables[tbl.table];
                  return (
                    <div key={tbl.table}>
                      <button
                        onClick={() => toggleTable(tbl.table)}
                        className="w-full flex items-center gap-1.5 py-1 px-1 rounded hover:bg-[var(--vsc-hover)] text-left cursor-pointer"
                      >
                        <span
                          className={`codicon ${
                            open
                              ? "codicon-chevron-down"
                              : "codicon-chevron-right"
                          } text-[14px] shrink-0`}
                        />
                        <span className="codicon codicon-table text-[#e3b341] text-[14px] shrink-0" />
                        <span className="font-medium truncate">{tbl.table}</span>
                      </button>
                      {open && (
                        <div className="pl-6 py-0.5 space-y-0.5">
                          <button
                            onClick={() => onQuickQueryTable(tbl.table)}
                            className="text-[11px] text-[var(--vsc-link)] hover:underline cursor-pointer mb-0.5"
                          >
                            SELECT * FROM {tbl.table}
                          </button>
                          {tbl.columns.map((col) => (
                            <div
                              key={col.name}
                              className="flex items-center justify-between text-[11px] text-[var(--vsc-text-muted)]"
                            >
                              <span className="truncate text-[var(--vsc-text)]">
                                {col.name}
                              </span>
                              <span className="ml-2 shrink-0">{col.type}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeView === "settings" && (
          <div className="px-3 py-2 space-y-4 overflow-y-auto flex-1 font-medium">
            <div>
              <label className="block text-[11px] font-semibold text-[var(--vsc-text-muted)] mb-1">
                COLOR THEME
              </label>
              <select
                value={themeId}
                onChange={(e) => onSelectTheme(e.target.value as ThemeId)}
                className="w-full px-2 py-1.5 rounded bg-[var(--vsc-editor)] border border-[var(--vsc-border)] text-[var(--vsc-text-bright)] outline-none font-medium"
              >
                {VSCODE_THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[var(--vsc-text-muted)] mb-1">
                PYTHON RUNNER MODE
              </label>
              <select
                value={runnerMode}
                onChange={(e) => onChangeRunnerMode(e.target.value as RunnerMode)}
                className="w-full px-2 py-1.5 rounded bg-[var(--vsc-editor)] border border-[var(--vsc-border)] text-[var(--vsc-text)] outline-none"
              >
                <option value="auto">Auto (WASM + Cloud MySQL)</option>
                <option value="browser">Browser WASM Only (Pyodide)</option>
                <option value="cloud">Cloud API Only (FastAPI)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[var(--vsc-text-muted)] mb-1">
                CLOUD API URL (FastAPI Backend)
              </label>
              <input
                type="url"
                value={apiInput}
                onChange={(e) => setApiInput(e.target.value)}
                placeholder="https://your-api.onrender.com"
                className="w-full px-2 py-1.5 rounded bg-[var(--vsc-editor)] border border-[var(--vsc-border)] text-[var(--vsc-text)] outline-none"
              />
              <button
                onClick={() => onSaveApiUrl(apiInput.trim())}
                className="mt-2 w-full h-[28px] px-2 rounded bg-[#0078d4] hover:bg-[#106ebe] text-white font-medium cursor-pointer"
              >
                Save API URL
              </button>
              <p className="mt-2 text-[11px] text-[var(--vsc-text-muted)] leading-relaxed">
                Leave blank when deployed together on Vercel. Set{" "}
                <code>TIDB_HOST</code>, <code>TIDB_USER</code>,{" "}
                <code>TIDB_PASSWORD</code> in Vercel Environment Variables to
                connect your free MySQL DBMS.
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
