"use client";

import React, { useState } from "react";
import { Code2, Loader2 } from "lucide-react";
import { APP_NAME } from "@/lib/config";
import { VSCODE_THEMES, type ThemeId } from "@/lib/themes";

interface TitleBarProps {
  activeTabLabel: string;
  isRunning: boolean;
  themeId: ThemeId;
  sidebarOpen: boolean;
  panelOpen: boolean;
  secondarySidebarOpen: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  canInstallPwa: boolean;
  onGoBack: () => void;
  onGoForward: () => void;
  onOpenQuickOpen: () => void;
  onRun: () => void;
  onSelectTheme: (id: ThemeId) => void;
  onToggleSidebar: () => void;
  onTogglePanel: () => void;
  onToggleSecondarySidebar: () => void;
  onOpenWelcome: () => void;
  onInstallPwa: () => void;
}

export function TitleBar({
  activeTabLabel,
  isRunning,
  themeId,
  sidebarOpen,
  panelOpen,
  secondarySidebarOpen,
  canGoBack,
  canGoForward,
  canInstallPwa,
  onGoBack,
  onGoForward,
  onOpenQuickOpen,
  onRun,
  onSelectTheme,
  onToggleSidebar,
  onTogglePanel,
  onToggleSecondarySidebar,
  onOpenWelcome,
  onInstallPwa,
}: TitleBarProps) {
  const [layoutMenuOpen, setLayoutMenuOpen] = useState(false);

  return (
    <header
      className="h-[36px] flex items-center justify-between px-2 select-none shrink-0 relative"
      style={{
        backgroundColor: "var(--vsc-titlebar)",
        color: "var(--vsc-text)",
      }}
    >
      {/* Left: App Icon */}
      <div className="flex items-center gap-1.5 sm:min-w-[110px]">
        <button
          onClick={onOpenWelcome}
          title={`${APP_NAME} — Welcome Page`}
          className="flex items-center gap-1.5 px-1 py-1 rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
        >
          <Code2 className="w-[18px] h-[18px] text-[#007acc] shrink-0" />
          <span className="text-[12px] font-semibold hidden md:inline">
            {APP_NAME}
          </span>
        </button>
      </div>

      {/* Center: Navigation Arrows + Command Center Quick Pick */}
      <div className="flex items-center gap-1 flex-1 justify-center max-w-[600px] px-1.5 min-w-0">
        <button
          onClick={onGoBack}
          disabled={!canGoBack}
          title="Go Back (Alt+LeftArrow)"
          className="hidden sm:flex w-[24px] h-[24px] items-center justify-center rounded hover:bg-[var(--vsc-hover)] disabled:opacity-35 cursor-pointer disabled:cursor-default shrink-0"
        >
          <span className="codicon codicon-arrow-left text-[15px]" />
        </button>
        <button
          onClick={onGoForward}
          disabled={!canGoForward}
          title="Go Forward (Alt+RightArrow)"
          className="hidden sm:flex w-[24px] h-[24px] items-center justify-center rounded hover:bg-[var(--vsc-hover)] disabled:opacity-35 cursor-pointer disabled:cursor-default shrink-0"
        >
          <span className="codicon codicon-arrow-right text-[15px]" />
        </button>

        <button
          onClick={onOpenQuickOpen}
          title="Search files & lessons (Ctrl+P)"
          className="flex-1 max-w-[440px] h-[24px] px-2.5 rounded-[6px] border flex items-center justify-center gap-1.5 text-[12px] font-medium transition-colors hover:border-[var(--vsc-focus-border)] cursor-pointer truncate min-w-0"
          style={{
            backgroundColor: "var(--vsc-input)",
            borderColor: "var(--vsc-border)",
            color: "var(--vsc-text)",
          }}
        >
          <span className="codicon codicon-search text-[13px] opacity-80 shrink-0" />
          <span className="truncate">
            {activeTabLabel && activeTabLabel !== "Workspace"
              ? activeTabLabel
              : "Workspace"}
          </span>
        </button>
      </div>

      {/* Right: Install PWA + Run + Layout Controls */}
      <div className="flex items-center gap-0.5 sm:min-w-[110px] justify-end shrink-0">
        {canInstallPwa && (
          <button
            onClick={onInstallPwa}
            title={`Install ${APP_NAME} as App`}
            className="flex items-center gap-1 px-2 h-[24px] rounded-[4px] border text-[11px] font-semibold hover:bg-[var(--vsc-hover)] cursor-pointer mr-1"
            style={{
              borderColor: "var(--vsc-border)",
              color: "var(--vsc-text-bright)",
            }}
          >
            <span className="codicon codicon-desktop-download text-[13px]" />
            <span className="hidden lg:inline">Install</span>
          </button>
        )}

        <button
          onClick={onRun}
          disabled={isRunning}
          title="Run Active File (Ctrl+Enter / F5)"
          className="flex items-center gap-1 px-2.5 h-[24px] rounded-[4px] text-[12px] font-semibold text-white transition-colors cursor-pointer mr-1"
          style={{ backgroundColor: "var(--vsc-button)" }}
        >
          {isRunning ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <span className="codicon codicon-play text-[13px]" />
          )}
          <span>{isRunning ? "Running" : "Run"}</span>
        </button>

        <button
          onClick={() => setLayoutMenuOpen((o) => !o)}
          title="Customize Layout & Themes"
          className="w-[26px] h-[26px] flex items-center justify-center rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
        >
          <span className="codicon codicon-layout text-[16px]" />
        </button>

        <button
          onClick={onToggleSidebar}
          title="Toggle Primary Side Bar (Ctrl+B)"
          className="hidden sm:flex w-[26px] h-[26px] items-center justify-center rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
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
          className="hidden sm:flex w-[26px] h-[26px] items-center justify-center rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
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
          className="hidden md:flex w-[26px] h-[26px] items-center justify-center rounded hover:bg-[var(--vsc-hover)] cursor-pointer"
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

      {/* Customize Layout & Theme Switcher Dropdown */}
      {layoutMenuOpen && (
        <div
          className="absolute right-2 top-[36px] z-50 w-64 py-1.5 rounded-md shadow-2xl border text-xs"
          style={{
            backgroundColor: "var(--vsc-menu)",
            borderColor: "var(--vsc-border)",
            color: "var(--vsc-text)",
          }}
          onMouseLeave={() => setLayoutMenuOpen(false)}
        >
          <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--vsc-text-muted)]">
            Layout
          </div>
          <button
            onClick={() => {
              onToggleSidebar();
              setLayoutMenuOpen(false);
            }}
            className="w-full px-3 py-1.5 flex items-center justify-between font-medium hover:bg-[var(--vsc-selection)] hover:text-white cursor-pointer"
          >
            <span>Primary Side Bar</span>
            <span className="text-[11px] opacity-80">
              {sidebarOpen ? "Visible" : "Hidden"}
            </span>
          </button>
          <button
            onClick={() => {
              onTogglePanel();
              setLayoutMenuOpen(false);
            }}
            className="w-full px-3 py-1.5 flex items-center justify-between font-medium hover:bg-[var(--vsc-selection)] hover:text-white cursor-pointer"
          >
            <span>Panel</span>
            <span className="text-[11px] opacity-80">
              {panelOpen ? "Visible" : "Hidden"}
            </span>
          </button>
          <button
            onClick={() => {
              onToggleSecondarySidebar();
              setLayoutMenuOpen(false);
            }}
            className="w-full px-3 py-1.5 flex items-center justify-between font-medium hover:bg-[var(--vsc-selection)] hover:text-white cursor-pointer"
          >
            <span>Secondary Side Bar</span>
            <span className="text-[11px] opacity-80">
              {secondarySidebarOpen ? "Visible" : "Hidden"}
            </span>
          </button>

          <div className="my-1 border-t border-[var(--vsc-border)]" />
          <div className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--vsc-text-muted)]">
            Color Theme
          </div>
          {VSCODE_THEMES.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                onSelectTheme(t.id);
                setLayoutMenuOpen(false);
              }}
              className="w-full px-3 py-1.5 flex items-center justify-between font-medium hover:bg-[var(--vsc-selection)] hover:text-white cursor-pointer"
            >
              <span>{t.label}</span>
              {themeId === t.id && (
                <span className="codicon codicon-check text-[13px]" />
              )}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
