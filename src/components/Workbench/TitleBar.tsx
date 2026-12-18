"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Play,
  Sun,
  Moon,
  PanelLeft,
  PanelBottom,
  TerminalSquare,
  Code2,
  Loader2,
} from "lucide-react";
import { APP_NAME } from "@/lib/config";

interface TitleBarProps {
  activeTabLabel: string;
  isRunning: boolean;
  theme: "dark" | "light";
  sidebarOpen: boolean;
  panelOpen: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onGoBack: () => void;
  onGoForward: () => void;
  onOpenQuickOpen: () => void;
  onOpenCommandPalette: () => void;
  onRun: () => void;
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
  onTogglePanel: () => void;
  onOpenWelcome: () => void;
}

export function TitleBar({
  activeTabLabel,
  isRunning,
  theme,
  sidebarOpen,
  panelOpen,
  canGoBack,
  canGoForward,
  onGoBack,
  onGoForward,
  onOpenQuickOpen,
  onOpenCommandPalette,
  onRun,
  onToggleTheme,
  onToggleSidebar,
  onTogglePanel,
  onOpenWelcome,
}: TitleBarProps) {
  return (
    <header
      className="h-[35px] flex items-center justify-between px-2.5 select-none shrink-0"
      style={{ backgroundColor: "var(--vsc-titlebar)" }}
    >
      {/* Left: VS Code-style App Icon */}
      <div className="flex items-center gap-2 min-w-[120px]">
        <button
          onClick={onOpenWelcome}
          title={`${APP_NAME} — Welcome Page`}
          className="flex items-center gap-1.5 px-1.5 py-1 rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
        >
          <Code2 className="w-[18px] h-[18px] text-[#0078d4] shrink-0" />
          <span className="text-xs font-medium tracking-tight hidden sm:inline text-[var(--vsc-text)]">
            {APP_NAME}
          </span>
        </button>
      </div>

      {/* Center: Navigation Arrows + Command Center Search Pill */}
      <div className="flex items-center gap-1.5 flex-1 justify-center max-w-[580px] px-2">
        <button
          onClick={onGoBack}
          disabled={!canGoBack}
          title="Go Back (Alt+Left)"
          className="p-1 rounded hover:bg-[var(--vsc-hover)] disabled:opacity-35 text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer disabled:cursor-default"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onGoForward}
          disabled={!canGoForward}
          title="Go Forward (Alt+Right)"
          className="p-1 rounded hover:bg-[var(--vsc-hover)] disabled:opacity-35 text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer disabled:cursor-default"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onOpenQuickOpen}
          title="Search files & lessons (Ctrl+P)"
          className="flex-1 max-w-[440px] h-[22px] px-3 rounded-[6px] border flex items-center justify-center gap-1.5 text-xs transition-colors hover:border-[var(--vsc-focus-border)] cursor-pointer truncate"
          style={{
            backgroundColor: "var(--vsc-input)",
            borderColor: "var(--vsc-border)",
            color: "var(--vsc-text)",
          }}
        >
          <Search className="w-3 h-3 text-[var(--vsc-text-muted)] shrink-0" />
          <span className="truncate">
            {activeTabLabel && activeTabLabel !== "Workspace"
              ? `${activeTabLabel} — ${APP_NAME}`
              : "Workspace"}
          </span>
        </button>
      </div>

      {/* Right: Run Button + VS Code Layout Controls */}
      <div className="flex items-center gap-0.5 min-w-[120px] justify-end">
        <button
          onClick={onRun}
          disabled={isRunning}
          title="Run Active File (Ctrl+Enter / F5)"
          className="flex items-center gap-1 px-2.5 h-[22px] rounded text-[11px] font-medium text-white bg-[#0078d4] hover:bg-[#106ebe] disabled:opacity-60 transition-colors cursor-pointer mr-1.5"
        >
          {isRunning ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Play className="w-3 h-3 fill-current" />
          )}
          <span>{isRunning ? "Running" : "Run"}</span>
        </button>

        <button
          onClick={onOpenCommandPalette}
          title="Command Palette (Ctrl+Shift+P / F1)"
          className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer hidden sm:flex"
        >
          <TerminalSquare className="w-4 h-4 stroke-[1.6]" />
        </button>
        <button
          onClick={onToggleSidebar}
          title="Toggle Primary Side Bar (Ctrl+B)"
          className={`p-1 rounded hover:bg-[var(--vsc-hover)] transition-colors cursor-pointer ${
            sidebarOpen ? "text-[var(--vsc-text)]" : "text-[var(--vsc-text-muted)]"
          }`}
        >
          <PanelLeft className="w-4 h-4 stroke-[1.6]" />
        </button>
        <button
          onClick={onTogglePanel}
          title="Toggle Panel (Ctrl+J)"
          className={`p-1 rounded hover:bg-[var(--vsc-hover)] transition-colors cursor-pointer ${
            panelOpen ? "text-[var(--vsc-text)]" : "text-[var(--vsc-text-muted)]"
          }`}
        >
          <PanelBottom className="w-4 h-4 stroke-[1.6]" />
        </button>
        <button
          onClick={onToggleTheme}
          title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Theme`}
          className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] transition-colors cursor-pointer"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 stroke-[1.6]" />
          ) : (
            <Moon className="w-4 h-4 stroke-[1.6]" />
          )}
        </button>
      </div>
    </header>
  );
}
