"use client";

import React, { useState } from "react";
import type { RunnerMode } from "./types";

interface StatusBarProps {
  language: "python" | "sql" | "plaintext" | "welcome" | "empty";
  cursorLine: number;
  cursorCol: number;
  problemCount: number;
  runnerMode: RunnerMode;
  dbConnected: boolean | null;
  lastDurationMs: number | null;
  notifications: string[];
  onCycleRunnerMode: () => void;
  onOpenProblems: () => void;
  onClearNotifications: () => void;
}

export function StatusBar({
  language,
  cursorLine,
  cursorCol,
  problemCount,
  runnerMode,
  dbConnected,
  lastDurationMs,
  notifications,
  onCycleRunnerMode,
  onOpenProblems,
  onClearNotifications,
}: StatusBarProps) {
  const [notifOpen, setNotifOpen] = useState(false);

  const langLabel =
    language === "python"
      ? "Python"
      : language === "sql"
      ? "MySQL"
      : language === "welcome"
      ? "Welcome"
      : language === "empty"
      ? ""
      : "Plain Text";

  return (
    <footer
      className="h-[26px] flex items-center justify-between pr-2.5 text-[12px] select-none shrink-0 relative"
      style={{
        backgroundColor: "var(--vsc-statusbar)",
        color: "var(--vsc-statusbar-fg)",
      }}
    >
      {/* Left */}
      <div className="flex items-center h-full">
        <button
          onClick={onCycleRunnerMode}
          title="PySQL Web Runner (click to switch Auto / WASM / Cloud)"
          className="h-full px-3 flex items-center gap-1.5 hover:bg-[rgba(255,255,255,0.12)] cursor-pointer"
        >
          <span className="codicon codicon-remote text-[14px]" />
          <span className="hidden sm:inline text-[11px]">
            {runnerMode === "auto"
              ? "PySQL Web"
              : runnerMode === "browser"
              ? "WASM Python"
              : "Cloud API"}
          </span>
        </button>

        <button
          onClick={onOpenProblems}
          title="No Problems"
          className="h-full px-2 flex items-center gap-1.5 hover:bg-[rgba(255,255,255,0.12)] cursor-pointer text-[11px]"
        >
          <span className="flex items-center gap-1">
            <span className="codicon codicon-error text-[13px]" />
            <span>{problemCount}</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="codicon codicon-warning text-[13px]" />
            <span>0</span>
          </span>
        </button>

        <div className="hidden sm:flex items-center gap-1 px-2 text-[11px] opacity-95">
          <span
            className={`codicon ${
              dbConnected === true ? "codicon-database" : "codicon-cpu"
            } text-[13px]`}
          />
          <span>
            {dbConnected === true
              ? "TiDB MySQL Connected"
              : "Browser Python Ready"}
          </span>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center h-full gap-0.5 text-[11px]">
        {lastDurationMs !== null && (
          <span className="hidden md:inline px-2">{lastDurationMs} ms</span>
        )}
        {language !== "welcome" && language !== "empty" && (
          <>
            <span className="hidden sm:inline px-2">
              Ln {cursorLine}, Col {cursorCol}
            </span>
            <span className="hidden md:inline px-2">Spaces: 4</span>
            <span className="hidden md:inline px-2">UTF-8</span>
            <span className="hidden md:inline px-2">LF</span>
          </>
        )}
        {langLabel && <span className="px-2">{langLabel}</span>}
        <span className="px-2">Layout: US</span>
        <button
          onClick={() => setNotifOpen((o) => !o)}
          title="Notifications"
          className="h-full px-2 flex items-center hover:bg-[rgba(255,255,255,0.12)] cursor-pointer relative"
        >
          <span className="codicon codicon-bell text-[14px]" />
          {notifications.length > 0 && (
            <span className="ml-1 text-[10px] font-bold">
              {notifications.length}
            </span>
          )}
        </button>
      </div>

      {/* Notifications Popover */}
      {notifOpen && (
        <div
          className="absolute right-2 bottom-[28px] z-50 w-80 rounded-md shadow-2xl border text-xs overflow-hidden"
          style={{
            backgroundColor: "var(--vsc-menu)",
            borderColor: "var(--vsc-border)",
            color: "var(--vsc-text)",
          }}
        >
          <div className="px-3 py-2 border-b border-[var(--vsc-border)] flex items-center justify-between text-[11px] uppercase tracking-wider font-medium">
            <span>
              {notifications.length > 0
                ? `Notifications (${notifications.length})`
                : "No New Notifications"}
            </span>
            {notifications.length > 0 && (
              <button
                onClick={onClearNotifications}
                className="text-[var(--vsc-link)] hover:underline cursor-pointer normal-case"
              >
                Clear All
              </button>
            )}
          </div>
          <div className="max-h-52 overflow-y-auto divide-y divide-[var(--vsc-border)]">
            {notifications.length === 0 ? (
              <div className="p-3 text-[var(--vsc-text-muted)]">
                All caught up!
              </div>
            ) : (
              notifications.map((n, i) => (
                <div key={i} className="p-2.5 flex items-start gap-2">
                  <span className="codicon codicon-info text-[#3794ff] mt-0.5" />
                  <span>{n}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
