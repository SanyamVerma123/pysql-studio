"use client";

import React, { useState } from "react";
import { Code2, Loader2 } from "lucide-react";
import { APP_NAME } from "@/lib/config";

interface TitleBarProps {
  activeTabLabel: string;
  isRunning: boolean;
  theme: "dark" | "light";
  sidebarOpen: boolean;
  panelOpen: boolean;
  secondarySidebarOpen: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onGoBack: () => void;
  onGoForward: () => void;
  onOpenQuickOpen: () => void;
  onRun: () => void;
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
  onTogglePanel: () => void;
  onToggleSecondarySidebar: () => void;
  onOpenWelcome: () => void;
}

export function TitleBar({
  activeTabLabel,
  isRunning,
  theme,
  sidebarOpen,
  panelOpen,
  secondarySidebarOpen,
  canGoBack,
  canGoForward,
  onGoBack,
  onGoForward,
  onOpenQuickOpen,
  onRun,
  onToggleTheme,
  onToggleSidebar,
  onTogglePanel,
  onToggleSecondarySidebar,
  onOpenWelcome,
}: TitleBarProps) {
  const [layoutMenuOpen, setLayoutMenuOpen] = useState(false);

  return (
    <header
      className="h-[35px] flex items-center justify-between px-2.5 select-none shrink-0 relative"
      style={{
        backgroundColor: "var(--vsc-titlebar)",
        color: "var(--vsc-text)",
      }}
    >
      {/* Left: Window App Icon */}
      <div className="flex items-center gap-2 min-w-[110px]">
        <button
          onClick={onOpenWelcome}
          title={`${APP_NAME} — Open Welcome Page`}
          className="flex items-center gap-1.5 px-1 py-0.5 rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
        >
          <Code2 className="w-[18px] h-[18px] text-[#007acc] shrink-0" />
          <span className="text-[12px] font-medium hidden sm:inline">
            {APP_NAME}
          </span>
        </button>
      </div>

      {/* Center: Navigation Arrows + Command Center Quick Pick */}
      <div className="flex items-center gap-1 flex-1 justify-center max-w-[600px] px-2">
        <button
          onClick={onGoBack}
          disabled={!canGoBack}
          title="Go Back (Alt+LeftArrow)"
          className="w-[22px] h-[22px] flex items-center justify-center rounded hover:bg-[var(--vsc-hover)] disabled:opacity-35 cursor-pointer disabled:cursor-default"
        >
          <span className="codicon codicon-arrow-left text-[15px]" />
        </button>
        <button
          onClick={onGoForward}
          disabled={!canGoForward}
          title="Go Forward (Alt+RightArrow)"
          className="w-[22px] h-[22px] flex items-center justify-center rounded hover:bg-[var(--vsc-hover)] disabled:opacity-35 cursor-pointer disabled:cursor-default"
        >
          <span className="codicon codicon-arrow-right text-[15px]" />
        </button>

        <button
          onClick={onOpenQuickOpen}
          title="Search files & lessons (Ctrl+P)"
          className="flex-1 max-w-[440px] h-[22px] px-3 rounded-[6px] border flex items-center justify-center gap-1.5 text-[12px] transition-colors hover:border-[var(--vsc-focus-border)] cursor-pointer truncate ml-1"
          style={{
            backgroundColor: "var(--vsc-input)",
            borderColor: "var(--vsc-border)",
            color: "var(--vsc-text)",
          }}
        >
          <span className="codicon codicon-search text-[13px] opacity-75 shrink-0" />
          <span className="truncate">
            {activeTabLabel && activeTabLabel !== "Workspace"
              ? activeTabLabel
              : "Workspace"}
          </span>
        </button>
      </div>

      {/* Right: Run + Exact 4 vscode.dev Layout Toolbar Actions */}
      <div className="flex items-center gap-0.5 min-w-[110px] justify-end">
        <button
          onClick={onRun}
          disabled={isRunning}
          title="Run Active File (Ctrl+Enter / F5)"
          className="flex items-center gap-1 px-2.5 h-[22px] rounded-[4px] text-[11px] font-medium text-white transition-colors cursor-pointer mr-1.5"
          style={{ backgroundColor: "var(--vsc-button)" }}
        >
          {isRunning ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <span className="codicon codicon-play text-[12px]" />
          )}
          <span>{isRunning ? "Running" : "Run"}</span>
        </button>

        <button
          onClick={() => setLayoutMenuOpen((o) => !o)}
          title="Customize Layout..."
          className="w-[24px] h-[24px] flex items-center justify-center rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
        >
          <span className="codicon codicon-layout text-[16px]" />
        </button>

        <button
          onClick={onToggleSidebar}
          title="Toggle Primary Side Bar (Ctrl+B)"
          className="w-[24px] h-[24px] flex items-center justify-center rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
        >
          <span
            className={`codicon ${
              sidebarOpen
                ? "codicon-layout-sidebar-left"
                : "codicon-layout-sidebar-left-off"
            } text-[16px]`}
          />
        </button>

        <button
          onClick={onTogglePanel}
          title="Toggle Panel (Ctrl+J)"
          className="w-[24px] h-[24px] flex items-center justify-center rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
        >
          <span
            className={`codicon ${
              panelOpen ? "codicon-layout-panel" : "codicon-layout-panel-off"
            } text-[16px]`}
          />
        </button>

        <button
          onClick={onToggleSecondarySidebar}
          title="Toggle Secondary Side Bar (Ctrl+Alt+B)"
          className="w-[24px] h-[24px] flex items-center justify-center rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
        >
          <span
            className={`codicon ${
              secondarySidebarOpen
                ? "codicon-layout-sidebar-right"
                : "codicon-layout-sidebar-right-off"
            } text-[16px]`}
          />
        </button>
      </div>

      {/* Customize Layout Dropdown */}
      {layoutMenuOpen && (
        <div
          className="absolute right-2 top-[34px] z-50 w-60 py-1.5 rounded-md shadow-2xl border text-xs"
          style={{
            backgroundColor: "var(--vsc-menu)",
            borderColor: "var(--vsc-border)",
            color: "var(--vsc-text)",
          }}
          onMouseLeave={() => setLayoutMenuOpen(false)}
        >
          <div className="px-3 py-1 text-[11px] font-semibold text-[var(--vsc-text-muted)]">
            Customize Layout
          </div>
          <button
            onClick={() => {
              onToggleSidebar();
              setLayoutMenuOpen(false);
            }}
            className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[var(--vsc-selection)] hover:text-white cursor-pointer"
          >
            <span>Primary Side Bar</span>
            <span className="text-[11px] opacity-75">
              {sidebarOpen ? "Visible" : "Hidden"}
            </span>
          </button>
          <button
            onClick={() => {
              onTogglePanel();
              setLayoutMenuOpen(false);
            }}
            className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[var(--vsc-selection)] hover:text-white cursor-pointer"
          >
            <span>Panel</span>
            <span className="text-[11px] opacity-75">
              {panelOpen ? "Visible" : "Hidden"}
            </span>
          </button>
          <button
            onClick={() => {
              onToggleSecondarySidebar();
              setLayoutMenuOpen(false);
            }}
            className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[var(--vsc-selection)] hover:text-white cursor-pointer"
          >
            <span>Secondary Side Bar</span>
            <span className="text-[11px] opacity-75">
              {secondarySidebarOpen ? "Visible" : "Hidden"}
            </span>
          </button>
          <div className="my-1 border-t border-[var(--vsc-border)]" />
          <button
            onClick={() => {
              onToggleTheme();
              setLayoutMenuOpen(false);
            }}
            className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[var(--vsc-selection)] hover:text-white cursor-pointer"
          >
            <span>Color Theme</span>
            <span className="text-[11px] opacity-75">
              {theme === "dark" ? "Dark+" : "Light+"}
            </span>
          </button>
        </div>
      )}
    </header>
  );
}
