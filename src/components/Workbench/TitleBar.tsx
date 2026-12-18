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
  LayoutGrid,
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
  onOpenCommandCenter: () => void;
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
  onOpenCommandCenter,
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
      {/* Left: App Icon */}
      <div className="flex items-center gap-2 min-w-[140px]">
        <button
          onClick={onOpenWelcome}
          title={`${APP_NAME} — Open Welcome Page`}
          className="flex items-center gap-1.5 px-1.5 py-1 rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
        >
          <Code2 className="w-[18px] h-[18px] text-[#0078d4] shrink-0" />
          <span className="text-xs font-semibold tracking-tight hidden sm:inline">
            {APP_NAME}
          </span>
        </button>
      </div>

      {/* Center: Navigation Arrows + Command Center Search Pill */}
      <div className="flex items-center gap-1.5 flex-1 justify-center max-w-[560px] px-2">
        <button
          onClick={onGoBack}
          disabled={!canGoBack}
          title="Go Back"
          className="p-1 rounded hover:bg-[var(--vsc-hover)] disabled:opacity-35 text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer disabled:cursor-default"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onGoForward}
          disabled={!canGoForward}
          title="Go Forward"
          className="p-1 rounded hover:bg-[var(--vsc-hover)] disabled:opacity-35 text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer disabled:cursor-default"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onOpenCommandCenter}
          title="Search files & Class 12 lessons (Ctrl+P)"
          className="flex-1 max-w-[420px] h-[22px] px-3 rounded-[6px] border flex items-center justify-center gap-1.5 text-xs transition-colors hover:border-[var(--vsc-focus-border)] cursor-pointer truncate"
          style={{
            backgroundColor: "var(--vsc-input)",
            borderColor: "var(--vsc-border)",
            color: "var(--vsc-text)",
          }}
        >
          <Search className="w-3 h-3 text-[var(--vsc-text-muted)] shrink-0" />
          <span className="truncate">
            {activeTabLabel ? `${APP_NAME} — ${activeTabLabel}` : "Workspace"}
          </span>
        </button>
      </div>

      {/* Right: Run Button + VS Code Layout Controls */}
      <div className="flex items-center gap-1 min-w-[140px] justify-end">
        <button
          onClick={onRun}
          disabled={isRunning}
          title="Run Active File (Ctrl+Enter)"
          className="flex items-center gap-1 px-2.5 h-[22px] rounded text-[11px] font-medium text-white bg-[#0078d4] hover:bg-[#106ebe] disabled:opacity-60 transition-colors cursor-pointer mr-1"
        >
          {isRunning ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Play className="w-3 h-3 fill-current" />
          )}
          <span>{isRunning ? "Running" : "Run"}</span>
        </button>

        <button
          onClick={onOpenCommandCenter}
          title="Quick Open (Ctrl+P)"
          className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer hidden sm:flex"
        >
          <LayoutGrid className="w-4 h-4 stroke-[1.6]" />
        </button>
        <button
          onClick={onToggleSidebar}
          title="Toggle Primary Side Bar"
          className={`p-1 rounded hover:bg-[var(--vsc-hover)] transition-colors cursor-pointer ${
            sidebarOpen ? "text-[var(--vsc-text)]" : "text-[var(--vsc-text-muted)]"
          }`}
        >
          <PanelLeft className="w-4 h-4 stroke-[1.6]" />
        </button>
        <button
          onClick={onTogglePanel}
          title="Toggle Panel"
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
