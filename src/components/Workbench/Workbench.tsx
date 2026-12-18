"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  X,
  FileCode2,
  Database,
  FileText,
  Sparkles,
  Play,
  MoreHorizontal,
  ChevronRight,
} from "lucide-react";
import {
  CLASS12_LESSONS,
  INITIAL_FILES,
  type LessonItem,
  type WorkspaceFile,
} from "@/data/lessons";
import { getApiBaseUrl } from "@/lib/config";
import { runPythonInBrowser } from "@/lib/pyodideRunner";
import { ActivityBar } from "./ActivityBar";
import { BottomPanel } from "./BottomPanel";
import { CommandPalette, type PaletteCommand } from "./CommandPalette";
import { Sidebar } from "./Sidebar";
import { StatusBar } from "./StatusBar";
import { TitleBar } from "./TitleBar";
import { WelcomeTab } from "./WelcomeTab";
import type {
  ActivityView,
  DbTableSchema,
  PanelTab,
  RunnerMode,
  SqlExecuteResponse,
  SqlStatementResult,
  TerminalEntry,
} from "./types";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center text-xs text-[var(--vsc-text-muted)]">
      Loading Monaco Editor...
    </div>
  ),
});

const STORAGE_KEY = "pysql_workspace_v1";
const WELCOME_STARTUP_KEY = "pysql_show_welcome";
const WELCOME_TAB_ID = "__welcome__";

function nowStamp(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function usesMysql(code: string): boolean {
  return /mysql\.connector|pymysql|get_connection\s*\(/i.test(code);
}

function TabIcon({ tabId }: { tabId: string }) {
  if (tabId === WELCOME_TAB_ID) {
    return <Sparkles className="w-3.5 h-3.5 text-[#3794ff] shrink-0" />;
  }
  if (tabId.endsWith(".py")) {
    return <FileCode2 className="w-3.5 h-3.5 text-[#3794ff] shrink-0" />;
  }
  if (tabId.endsWith(".sql")) {
    return <Database className="w-3.5 h-3.5 text-[#e3b341] shrink-0" />;
  }
  return <FileText className="w-3.5 h-3.5 text-[#8b949e] shrink-0" />;
}

export function Workbench() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [files, setFiles] = useState<WorkspaceFile[]>(INITIAL_FILES);
  const [showWelcomeOnStartup, setShowWelcomeOnStartup] = useState<boolean>(true);
  const [openTabs, setOpenTabs] = useState<string[]>([WELCOME_TAB_ID, "main.py"]);
  const [activeTabId, setActiveTabId] = useState<string>(WELCOME_TAB_ID);

  // Navigation history
  const [navHistory, setNavHistory] = useState<string[]>([WELCOME_TAB_ID]);
  const [navIndex, setNavIndex] = useState<number>(0);

  // Layout & Resizable Sashes
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [sidebarWidth, setSidebarWidth] = useState<number>(260);
  const [draggingSidebar, setDraggingSidebar] = useState<boolean>(false);

  const [panelOpen, setPanelOpen] = useState<boolean>(true);
  const [panelHeight, setPanelHeight] = useState<number>(220);
  const [panelMaximized, setPanelMaximized] = useState<boolean>(false);
  const [draggingPanel, setDraggingPanel] = useState<boolean>(false);

  const [activeView, setActiveView] = useState<ActivityView>("explorer");
  const [activePanelTab, setActivePanelTab] = useState<PanelTab>("terminal");

  // Command Palette / Quick Open
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);
  const [paletteQuery, setPaletteQuery] = useState<string>("");

  const [cursorLine, setCursorLine] = useState<number>(1);
  const [cursorCol, setCursorCol] = useState<number>(1);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const editorRef = useRef<any>(null);

  const [runnerMode, setRunnerMode] = useState<RunnerMode>("auto");
  const [apiUrl, setApiUrl] = useState<string>("");
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [dbSchema, setDbSchema] = useState<DbTableSchema[]>([]);
  const [dbLoading, setDbLoading] = useState<boolean>(false);

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [lastDurationMs, setLastDurationMs] = useState<number | null>(null);
  const [terminalEntries, setTerminalEntries] = useState<TerminalEntry[]>([]);
  const [sqlResults, setSqlResults] = useState<SqlStatementResult[]>([]);
  const [sqlError, setSqlError] = useState<string | null>(null);

  // Restore saved workspace & welcome preference
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WorkspaceFile[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setFiles(parsed);
        }
      }
      const welcomePref = localStorage.getItem(WELCOME_STARTUP_KEY);
      if (welcomePref === "false") {
        setShowWelcomeOnStartup(false);
        setOpenTabs(["main.py", "practice.sql"]);
        setActiveTabId("main.py");
        setNavHistory(["main.py"]);
      }
      const savedUrl = localStorage.getItem("pysql_api_url") || "";
      setApiUrl(savedUrl);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
    } catch {
      // ignore storage errors
    }
  }, [files]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Smooth drag resizing for Sidebar and Bottom Panel
  useEffect(() => {
    if (!draggingSidebar && !draggingPanel) return;

    const onMouseMove = (e: MouseEvent) => {
      if (draggingSidebar) {
        const nextWidth = Math.min(520, Math.max(170, e.clientX - 52));
        setSidebarWidth(nextWidth);
      }
      if (draggingPanel) {
        const nextHeight = Math.min(
          520,
          Math.max(100, window.innerHeight - e.clientY - 26)
        );
        setPanelHeight(nextHeight);
        setPanelMaximized(false);
      }
    };

    const onMouseUp = () => {
      setDraggingSidebar(false);
      setDraggingPanel(false);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [draggingPanel, draggingSidebar]);

  const navigateToTab = useCallback(
    (tabId: string) => {
      setActiveTabId(tabId);
      setOpenTabs((prev) => (prev.includes(tabId) ? prev : [...prev, tabId]));
      setNavHistory((prev) => {
        const sliced = prev.slice(0, navIndex + 1);
        if (sliced[sliced.length - 1] === tabId) return sliced;
        const next = [...sliced, tabId];
        setNavIndex(next.length - 1);
        return next;
      });
    },
    [navIndex]
  );

  const handleGoBack = () => {
    if (navIndex <= 0) return;
    const nextIdx = navIndex - 1;
    setNavIndex(nextIdx);
    const target = navHistory[nextIdx];
    setOpenTabs((prev) => (prev.includes(target) ? prev : [...prev, target]));
    setActiveTabId(target);
  };

  const handleGoForward = () => {
    if (navIndex >= navHistory.length - 1) return;
    const nextIdx = navIndex + 1;
    setNavIndex(nextIdx);
    const target = navHistory[nextIdx];
    setOpenTabs((prev) => (prev.includes(target) ? prev : [...prev, target]));
    setActiveTabId(target);
  };

  const appendTerminal = useCallback(
    (source: TerminalEntry["source"], text: string, isError = false) => {
      setTerminalEntries((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()}`,
          timestamp: nowStamp(),
          source,
          text,
          isError,
        },
      ]);
    },
    []
  );

  const refreshSchema = useCallback(async () => {
    const base = getApiBaseUrl();
    setDbLoading(true);
    try {
      const res = await fetch(`${base}/api/db/schema`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setDbSchema(data.tables || []);
      setDbConnected(true);
    } catch {
      setDbConnected(false);
    } finally {
      setDbLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSchema();
  }, [refreshSchema]);

  const activeFile =
    activeTabId === WELCOME_TAB_ID
      ? null
      : files.find((f) => f.name === activeTabId) ?? null;

  const handleCloseTab = useCallback(
    (tabId: string, e?: React.MouseEvent) => {
      e?.stopPropagation();
      const nextTabs = openTabs.filter((t) => t !== tabId);
      setOpenTabs(nextTabs.length ? nextTabs : [WELCOME_TAB_ID]);
      if (activeTabId === tabId) {
        setActiveTabId(nextTabs[nextTabs.length - 1] ?? WELCOME_TAB_ID);
      }
    },
    [activeTabId, openTabs]
  );

  const handleCodeChange = (value: string | undefined) => {
    if (value === undefined || !activeFile) return;
    setFiles((prev) =>
      prev.map((f) =>
        f.name === activeFile.name ? { ...f, content: value } : f
      )
    );
  };

  const handleCreateFile = useCallback(
    (name: string) => {
      if (files.some((f) => f.name === name)) {
        navigateToTab(name);
        return;
      }
      const language: WorkspaceFile["language"] = name.endsWith(".py")
        ? "python"
        : name.endsWith(".sql")
        ? "sql"
        : "plaintext";
      setFiles((prev) => [...prev, { name, language, content: "" }]);
      navigateToTab(name);
    },
    [files, navigateToTab]
  );

  const handleDeleteFile = (name: string) => {
    if (files.length <= 1) return;
    const remaining = files.filter((f) => f.name !== name);
    setFiles(remaining);
    const nextTabs = openTabs.filter((t) => t !== name);
    setOpenTabs(nextTabs.length ? nextTabs : [WELCOME_TAB_ID]);
    if (activeTabId === name) {
      setActiveTabId(nextTabs[0] || WELCOME_TAB_ID);
    }
  };

  const handleResetWorkspace = () => {
    setFiles(INITIAL_FILES);
    setOpenTabs([WELCOME_TAB_ID, "main.py", "practice.sql"]);
    navigateToTab("main.py");
    appendTerminal("system", "Workspace reset to Class 12 starter files.");
  };

  const handleLoadLesson = (lesson: LessonItem) => {
    const exists = files.some((f) => f.name === lesson.targetFile);
    if (exists) {
      setFiles((prev) =>
        prev.map((f) =>
          f.name === lesson.targetFile ? { ...f, content: lesson.code } : f
        )
      );
    } else {
      setFiles((prev) => [
        ...prev,
        {
          name: lesson.targetFile,
          language: lesson.language,
          content: lesson.code,
        },
      ]);
    }
    navigateToTab(lesson.targetFile);
  };

  const handleResetDb = async () => {
    const base = getApiBaseUrl();
    try {
      const res = await fetch(`${base}/api/db/reset`, { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      appendTerminal("mysql", "Sandbox database reset successfully.");
      await refreshSchema();
    } catch (err) {
      appendTerminal(
        "mysql",
        `Could not reset database: ${
          err instanceof Error ? err.message : String(err)
        }`,
        true
      );
    }
  };

  const executeSql = useCallback(
    async (sqlText: string) => {
      setPanelOpen(true);
      setActivePanelTab("results");
      setSqlError(null);
      const base = getApiBaseUrl();
      const res = await fetch(`${base}/api/sql/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql: sqlText }),
      });
      const data = (await res.json()) as SqlExecuteResponse;
      setLastDurationMs(data.duration_ms ?? null);
      if (!res.ok || !data.ok) {
        setSqlError(data.error || `HTTP ${res.status}`);
        setSqlResults(data.results || []);
      } else {
        setSqlResults(data.results || []);
        refreshSchema();
      }
    },
    [refreshSchema]
  );

  const executePythonFile = useCallback(
    async (codeText: string) => {
      setPanelOpen(true);
      setActivePanelTab("terminal");
      const shouldUseCloud =
        runnerMode === "cloud" ||
        (runnerMode === "auto" && usesMysql(codeText));

      if (shouldUseCloud) {
        const base = getApiBaseUrl();
        const res = await fetch(`${base}/api/python/execute`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: codeText }),
        });
        const data = await res.json();
        setLastDurationMs(data.duration_ms ?? null);
        if (data.stdout) appendTerminal("python-cloud", data.stdout);
        if (data.stderr) appendTerminal("python-cloud", data.stderr, true);
        if (!data.stdout && !data.stderr) {
          appendTerminal("python-cloud", "(Program finished with no output)");
        }
      } else {
        const result = await runPythonInBrowser(codeText, files);
        setLastDurationMs(result.durationMs);
        setFiles(result.updatedFiles);
        if (result.stdout) appendTerminal("python-wasm", result.stdout);
        if (result.stderr) appendTerminal("python-wasm", result.stderr, true);
        if (!result.stdout && !result.stderr) {
          appendTerminal("python-wasm", "(Program finished with no output)");
        }
      }
    },
    [appendTerminal, files, runnerMode]
  );

  const handleRun = useCallback(async () => {
    if (!activeFile || isRunning) return;
    setIsRunning(true);
    try {
      if (activeFile.language === "sql") {
        await executeSql(activeFile.content);
      } else if (activeFile.language === "python") {
        await executePythonFile(activeFile.content);
      } else {
        setPanelOpen(true);
        setActivePanelTab("terminal");
        appendTerminal(
          "system",
          `Cannot execute '${activeFile.name}'. Open a .py or .sql file to run.`
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (activeFile.language === "sql") {
        setSqlError(`Cloud API unreachable (${msg}).`);
      } else {
        appendTerminal("system", `Execution error: ${msg}`, true);
      }
    } finally {
      setIsRunning(false);
    }
  }, [activeFile, appendTerminal, executePythonFile, executeSql, isRunning]);

  const handleTerminalCommand = async (raw: string) => {
    appendTerminal("shell", `$ ${raw}`);
    const [cmd, ...rest] = raw.split(/\s+/);
    const arg = rest.join(" ");

    if (cmd === "clear" || cmd === "cls") {
      setTerminalEntries([]);
    } else if (cmd === "help") {
      appendTerminal(
        "shell",
        "Commands: ls | cat <file> | python <file.py> | sql <query> | clear"
      );
    } else if (cmd === "ls") {
      appendTerminal("shell", files.map((f) => f.name).join("  "));
    } else if (cmd === "cat") {
      const target = files.find((f) => f.name === arg);
      if (!target) appendTerminal("shell", `cat: ${arg}: No such file`, true);
      else appendTerminal("shell", target.content || "(empty file)");
    } else if (cmd === "python" || cmd === "python3") {
      const target = files.find((f) => f.name === arg);
      if (!target) appendTerminal("shell", `python: can't open '${arg}'`, true);
      else await executePythonFile(target.content);
    } else if (cmd === "sql") {
      if (!arg) appendTerminal("shell", "Usage: sql SELECT * FROM students;", true);
      else await executeSql(arg);
    } else {
      appendTerminal("shell", `Unknown command '${cmd}'. Type 'help'.`, true);
    }
  };

  const handleQuickQueryTable = async (table: string) => {
    const queryFile = "quick_query.sql";
    const sql = `SELECT * FROM ${table} LIMIT 50;\n`;
    setFiles((prev) => {
      const exists = prev.some((f) => f.name === queryFile);
      if (exists) {
        return prev.map((f) =>
          f.name === queryFile ? { ...f, content: sql } : f
        );
      }
      return [...prev, { name: queryFile, language: "sql", content: sql }];
    });
    navigateToTab(queryFile);
    await executeSql(sql);
  };

  const handleJumpToLine = (line: number) => {
    if (!editorRef.current) return;
    editorRef.current.revealLineInCenter(line);
    editorRef.current.setPosition({ lineNumber: line, column: 1 });
    editorRef.current.focus();
  };

  // Global VS Code Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const ctrl = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (e.key === "F1" || (ctrl && e.shiftKey && key === "p")) {
        e.preventDefault();
        setPaletteQuery(">");
        setPaletteOpen(true);
      } else if (ctrl && !e.shiftKey && key === "p") {
        e.preventDefault();
        setPaletteQuery("");
        setPaletteOpen(true);
      } else if ((ctrl && e.key === "Enter") || e.key === "F5") {
        e.preventDefault();
        handleRun();
      } else if (ctrl && key === "b") {
        e.preventDefault();
        setSidebarOpen((o) => !o);
      } else if (ctrl && (key === "j" || e.key === "`")) {
        e.preventDefault();
        setPanelOpen((o) => !o);
      } else if (ctrl && key === "s") {
        e.preventDefault();
        appendTerminal("system", "Workspace saved to browser storage.");
      } else if (ctrl && key === "w") {
        e.preventDefault();
        handleCloseTab(activeTabId);
      } else if (ctrl && e.shiftKey && key === "e") {
        e.preventDefault();
        setActiveView("explorer");
        setSidebarOpen(true);
      } else if (ctrl && e.shiftKey && key === "f") {
        e.preventDefault();
        setActiveView("search");
        setSidebarOpen(true);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTabId, appendTerminal, handleCloseTab, handleRun]);

  const handleSelectView = (view: ActivityView) => {
    if (sidebarOpen && activeView === view) {
      setSidebarOpen(false);
    } else {
      setActiveView(view);
      setSidebarOpen(true);
    }
  };

  const handleSaveApiUrl = (url: string) => {
    setApiUrl(url);
    localStorage.setItem("pysql_api_url", url);
    refreshSchema();
    appendTerminal("system", `Cloud API URL updated: ${url || "(default /api)"}`);
  };

  const handleToggleWelcomeStartup = (val: boolean) => {
    setShowWelcomeOnStartup(val);
    localStorage.setItem(WELCOME_STARTUP_KEY, String(val));
  };

  const cycleRunnerMode = () => {
    const order: RunnerMode[] = ["auto", "browser", "cloud"];
    setRunnerMode(order[(order.indexOf(runnerMode) + 1) % order.length]);
  };

  const commands: PaletteCommand[] = [
    {
      id: "run",
      label: "Run Active File (Python / MySQL)",
      shortcut: "Ctrl+Enter",
      action: handleRun,
    },
    {
      id: "new-file",
      label: "File: New Python File",
      shortcut: "Ctrl+N",
      action: () => handleCreateFile(`script_${files.length + 1}.py`),
    },
    {
      id: "toggle-sidebar",
      label: "View: Toggle Primary Side Bar",
      shortcut: "Ctrl+B",
      action: () => setSidebarOpen((o) => !o),
    },
    {
      id: "toggle-panel",
      label: "View: Toggle Terminal Panel",
      shortcut: "Ctrl+J",
      action: () => setPanelOpen((o) => !o),
    },
    {
      id: "toggle-theme",
      label: "Preferences: Toggle Dark / Light Color Theme",
      action: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    },
    {
      id: "welcome",
      label: "Help: Open Welcome Page",
      action: () => navigateToTab(WELCOME_TAB_ID),
    },
    {
      id: "reset-ws",
      label: "Workspace: Reset Class 12 Starter Files",
      action: handleResetWorkspace,
    },
    {
      id: "reset-db",
      label: "MySQL: Reset Sandbox Tables",
      action: handleResetDb,
    },
  ];

  const problemCount =
    terminalEntries.filter((e) => e.isError).length + (sqlError ? 1 : 0);

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden"
      style={{ backgroundColor: "var(--vsc-canvas)" }}
    >
      <TitleBar
        activeTabLabel={
          activeTabId === WELCOME_TAB_ID ? "Workspace" : activeTabId
        }
        isRunning={isRunning}
        theme={theme}
        sidebarOpen={sidebarOpen}
        panelOpen={panelOpen}
        canGoBack={navIndex > 0}
        canGoForward={navIndex < navHistory.length - 1}
        onGoBack={handleGoBack}
        onGoForward={handleGoForward}
        onOpenQuickOpen={() => {
          setPaletteQuery("");
          setPaletteOpen(true);
        }}
        onOpenCommandPalette={() => {
          setPaletteQuery(">");
          setPaletteOpen(true);
        }}
        onRun={handleRun}
        onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onTogglePanel={() => setPanelOpen((o) => !o)}
        onOpenWelcome={() => navigateToTab(WELCOME_TAB_ID)}
      />

      <CommandPalette
        open={paletteOpen}
        query={paletteQuery}
        files={files}
        lessons={CLASS12_LESSONS}
        commands={commands}
        onChangeQuery={setPaletteQuery}
        onSelectFile={navigateToTab}
        onSelectLesson={handleLoadLesson}
        onClose={() => setPaletteOpen(false)}
      />

      {/* Middle Area */}
      <div className="flex-1 flex min-h-0 overflow-hidden pr-1 pb-1">
        <ActivityBar
          activeView={activeView}
          sidebarOpen={sidebarOpen}
          onSelectView={handleSelectView}
          onNewFile={() => {
            setActiveView("explorer");
            setSidebarOpen(true);
            handleCreateFile(`script_${files.length + 1}.py`);
          }}
          onRun={handleRun}
          onOpenWelcome={() => navigateToTab(WELCOME_TAB_ID)}
          onToggleTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onTogglePanel={() => setPanelOpen((o) => !o)}
          onOpenCommandPalette={() => {
            setPaletteQuery(">");
            setPaletteOpen(true);
          }}
          onOpenQuickOpen={() => {
            setPaletteQuery("");
            setPaletteOpen(true);
          }}
        />

        {sidebarOpen && (
          <>
            <Sidebar
              width={sidebarWidth}
              activeView={activeView}
              files={files}
              activeFile={activeFile}
              activeTabId={activeTabId}
              lessons={CLASS12_LESSONS}
              dbSchema={dbSchema}
              dbLoading={dbLoading}
              apiUrl={apiUrl}
              runnerMode={runnerMode}
              terminalEntries={terminalEntries}
              onSelectFile={navigateToTab}
              onCreateFile={handleCreateFile}
              onDeleteFile={handleDeleteFile}
              onResetWorkspace={handleResetWorkspace}
              onLoadLesson={handleLoadLesson}
              onRefreshSchema={refreshSchema}
              onResetDb={handleResetDb}
              onSaveApiUrl={handleSaveApiUrl}
              onChangeRunnerMode={setRunnerMode}
              onRun={handleRun}
              onJumpToLine={handleJumpToLine}
              onQuickQueryTable={handleQuickQueryTable}
            />
            <div
              className="vsc-sash-vertical"
              data-dragging={draggingSidebar}
              onMouseDown={() => setDraggingSidebar(true)}
            />
          </>
        )}

        {/* Right Column: Floating Editor Group + Resizable Bottom Panel */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {!panelMaximized && (
            <div
              className="flex-1 flex flex-col min-h-0 vsc-floating-card-focused"
              style={{ backgroundColor: "var(--vsc-editor)" }}
            >
              {/* Editor Tab Bar */}
              <div
                className="h-[35px] flex items-center justify-between border-b select-none shrink-0"
                style={{
                  backgroundColor: "var(--vsc-tab-inactive)",
                  borderColor: "var(--vsc-border)",
                }}
              >
                <div className="flex items-center h-full overflow-x-auto">
                  {openTabs.map((tabId) => {
                    const isActive = tabId === activeTabId;
                    const label = tabId === WELCOME_TAB_ID ? "Welcome" : tabId;
                    return (
                      <div
                        key={tabId}
                        onClick={() => navigateToTab(tabId)}
                        className={`h-full flex items-center gap-2 px-3 text-xs border-r cursor-pointer shrink-0 ${
                          isActive
                            ? "bg-[var(--vsc-tab-active)] text-[var(--vsc-text-bright)] border-t-2 border-t-[var(--vsc-focus-border)]"
                            : "text-[var(--vsc-text-muted)] hover:bg-[var(--vsc-hover)]"
                        }`}
                        style={{ borderRightColor: "var(--vsc-border)" }}
                      >
                        <TabIcon tabId={tabId} />
                        <span className={tabId === WELCOME_TAB_ID ? "italic" : ""}>
                          {label}
                        </span>
                        <button
                          onClick={(e) => handleCloseTab(tabId, e)}
                          className="p-0.5 rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 px-2 shrink-0">
                  {activeFile && (
                    <button
                      onClick={handleRun}
                      title="Run File (Ctrl+Enter)"
                      className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <MoreHorizontal className="w-4 h-4 text-[var(--vsc-text-muted)]" />
                </div>
              </div>

              {/* Breadcrumbs Bar (22px, exact vscode.dev mid-bar) */}
              {activeFile && (
                <div
                  className="h-[22px] px-3 flex items-center gap-1 text-[11px] border-b select-none shrink-0"
                  style={{
                    backgroundColor: "var(--vsc-editor)",
                    borderColor: "var(--vsc-border)",
                    color: "var(--vsc-text-muted)",
                  }}
                >
                  <span>pysql-workspace</span>
                  <ChevronRight className="w-3 h-3" />
                  <TabIcon tabId={activeFile.name} />
                  <span className="text-[var(--vsc-text)]">
                    {activeFile.name}
                  </span>
                </div>
              )}

              {/* Editor Body or Welcome Tab */}
              <div className="flex-1 min-h-0">
                {activeTabId === WELCOME_TAB_ID ? (
                  <WelcomeTab
                    recentFiles={files}
                    lessons={CLASS12_LESSONS}
                    showOnStartup={showWelcomeOnStartup}
                    onToggleShowOnStartup={handleToggleWelcomeStartup}
                    onNewFile={() => {
                      setActiveView("explorer");
                      setSidebarOpen(true);
                      handleCreateFile(`script_${files.length + 1}.py`);
                    }}
                    onOpenFile={navigateToTab}
                    onLoadLesson={handleLoadLesson}
                  />
                ) : activeFile ? (
                  <MonacoEditor
                    height="100%"
                    path={activeFile.name}
                    language={activeFile.language}
                    value={activeFile.content}
                    theme={theme === "dark" ? "vs-dark" : "light"}
                    onChange={handleCodeChange}
                    onMount={(editor) => {
                      editorRef.current = editor;
                      editor.onDidChangeCursorPosition((e) => {
                        setCursorLine(e.position.lineNumber);
                        setCursorCol(e.position.column);
                      });
                    }}
                    options={{
                      readOnly: Boolean(activeFile.isBinary),
                      minimap: { enabled: false },
                      fontSize: 14,
                      fontFamily:
                        "'Cascadia Code', Consolas, 'Courier New', monospace",
                      lineNumbers: "on",
                      automaticLayout: true,
                      scrollBeyondLastLine: false,
                      tabSize: 4,
                      wordWrap: "on",
                    }}
                  />
                ) : null}
              </div>
            </div>
          )}

          {panelOpen && (
            <>
              {!panelMaximized && (
                <div
                  className="vsc-sash-horizontal"
                  data-dragging={draggingPanel}
                  onMouseDown={() => setDraggingPanel(true)}
                />
              )}
              <BottomPanel
                height={panelHeight}
                maximized={panelMaximized}
                activeTab={activePanelTab}
                terminalEntries={terminalEntries}
                sqlResults={sqlResults}
                sqlError={sqlError}
                onSelectTab={setActivePanelTab}
                onClearTerminal={() => setTerminalEntries([])}
                onToggleMaximize={() => setPanelMaximized((m) => !m)}
                onClosePanel={() => {
                  setPanelOpen(false);
                  setPanelMaximized(false);
                }}
                onTerminalCommand={handleTerminalCommand}
              />
            </>
          )}
        </main>
      </div>

      <StatusBar
        language={
          activeTabId === WELCOME_TAB_ID
            ? "welcome"
            : activeFile?.language ?? "python"
        }
        cursorLine={cursorLine}
        cursorCol={cursorCol}
        problemCount={problemCount}
        runnerMode={runnerMode}
        dbConnected={dbConnected}
        lastDurationMs={lastDurationMs}
        onCycleRunnerMode={cycleRunnerMode}
        onOpenProblems={() => {
          setPanelOpen(true);
          setActivePanelTab("problems");
        }}
      />
    </div>
  );
}
