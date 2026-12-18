"use client";

import React from "react";
import {
  Cpu,
  Cloud,
  XCircle,
  AlertTriangle,
  Bell,
  ArrowLeftRight,
} from "lucide-react";
import type { RunnerMode } from "./types";

interface StatusBarProps {
  language: "python" | "sql" | "plaintext" | "welcome";
  cursorLine: number;
  cursorCol: number;
  problemCount: number;
  runnerMode: RunnerMode;
  dbConnected: boolean | null;
  lastDurationMs: number | null;
  onCycleRunnerMode: () => void;
  onOpenProblems: () => void;
}

export function StatusBar({
  language,
  cursorLine,
  cursorCol,
  problemCount,
  runnerMode,
  dbConnected,
  lastDurationMs,
  onCycleRunnerMode,
  onOpenProblems,
}: StatusBarProps) {
  const langLabel =
    language === "python"
      ? "Python"
      : language === "sql"
      ? "MySQL"
      : language === "welcome"
      ? "Welcome"
      : "Plain Text";

  return (
    <footer
      className="h-[22px] flex items-center justify-between pr-3 text-[11px] select-none shrink-0"
      style={{
        backgroundColor: "var(--vsc-statusbar)",
        color: "var(--vsc-text-muted)",
      }}
    >
      {/* Left */}
      <div className="flex items-center h-full gap-3">
        <button
          onClick={onCycleRunnerMode}
          title="PySQL Web Runner (click to switch Auto / WASM / Cloud)"
          className="h-full px-2.5 flex items-center gap-1.5 text-white font-medium cursor-pointer"
          style={{ backgroundColor: "var(--vsc-accent)" }}
        >
          <ArrowLeftRight className="w-3 h-3" />
          <span>
            {runnerMode === "auto"
              ? "PySQL Web"
              : runnerMode === "browser"
              ? "WASM Python"
              : "Cloud API"}
          </span>
        </button>

        <button
          onClick={onOpenProblems}
          title="Problems"
          className="flex items-center gap-1.5 hover:text-[var(--vsc-text)] cursor-pointer"
        >
          <span className="flex items-center gap-0.5">
            <XCircle className="w-3 h-3" />
            <span>{problemCount}</span>
          </span>
          <span className="flex items-center gap-0.5">
            <AlertTriangle className="w-3 h-3" />
            <span>0</span>
          </span>
        </button>

        <div className="hidden sm:flex items-center gap-1">
          {runnerMode === "cloud" ? (
            <Cloud className="w-3 h-3 text-[#3794ff]" />
          ) : (
            <Cpu className="w-3 h-3 text-[#4ec9b0]" />
          )}
          <span>
            {dbConnected === true
              ? "MySQL Connected"
              : "Browser Python Ready"}
          </span>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {lastDurationMs !== null && (
          <span className="hidden md:inline">{lastDurationMs} ms</span>
        )}
        {language !== "welcome" && (
          <>
            <span className="hidden sm:inline">
              Ln {cursorLine}, Col {cursorCol}
            </span>
            <span className="hidden md:inline">Spaces: 4</span>
            <span className="hidden md:inline">UTF-8</span>
            <span className="hidden md:inline">LF</span>
          </>
        )}
        <span className="text-[var(--vsc-text)]">{langLabel}</span>
        <span className="hidden sm:inline">Layout: US</span>
        <Bell className="w-3 h-3" />
      </div>
    </footer>
  );
}
