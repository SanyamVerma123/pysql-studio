"use client";

import React, { useState } from "react";
import type { ActivityView } from "./types";

interface ActivityBarProps {
  activeView: ActivityView;
  sidebarOpen: boolean;
  onSelectView: (view: ActivityView) => void;
  onNewFile: () => void;
  onRun: () => void;
  onOpenWelcome: () => void;
  onOpenThemePicker: () => void;
  onToggleSidebar: () => void;
  onTogglePanel: () => void;
  onOpenCommandPalette: () => void;
  onOpenQuickOpen: () => void;
}

const TOP_ITEMS: { id: ActivityView; label: string; codicon: string }[] = [
  { id: "explorer", label: "Explorer (Ctrl+Shift+E)", codicon: "codicon-files" },
  { id: "search", label: "Search (Ctrl+Shift+F)", codicon: "codicon-search" },
  {
    id: "lessons",
    label: "Class 12 Lessons (Ctrl+Shift+G)",
    codicon: "codicon-source-control",
  },
  {
    id: "run",
    label: "Run and Debug (Ctrl+Shift+D)",
    codicon: "codicon-debug-alt",
  },
  {
    id: "database",
    label: "MySQL Explorer (Ctrl+Shift+X)",
    codicon: "codicon-extensions",
  },
];

export function ActivityBar({
  activeView,
  sidebarOpen,
  onSelectView,
  onNewFile,
  onRun,
  onOpenWelcome,
  onOpenThemePicker,
  onToggleSidebar,
  onTogglePanel,
  onOpenCommandPalette,
  onOpenQuickOpen,
}: ActivityBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [gearOpen, setGearOpen] = useState(false);

  const MenuRow = ({
    label,
    shortcut,
    onClick,
  }: {
    label: string;
    shortcut?: string;
    onClick: () => void;
  }) => (
    <button
      onClick={() => {
        onClick();
        setMenuOpen(false);
        setGearOpen(false);
      }}
      className="w-full text-left px-3 py-1.5 flex items-center justify-between font-medium hover:bg-[var(--vsc-selection)] hover:text-white cursor-pointer"
    >
      <span>{label}</span>
      {shortcut && <span className="text-[11px] opacity-75 ml-4">{shortcut}</span>}
    </button>
  );

  return (
    <aside
      className="w-[42px] flex flex-col justify-between items-center py-1 select-none shrink-0 relative"
      style={{ backgroundColor: "var(--vsc-activitybar)" }}
    >
      {/* Top Section: Hamburger + Views */}
      <div className="w-full flex flex-col items-center gap-1">
        <button
          onClick={() => {
            setMenuOpen((o) => !o);
            setGearOpen(false);
          }}
          title="Application Menu"
          className="w-full h-[36px] flex items-center justify-center cursor-pointer"
          style={{ color: "var(--vsc-activity-inactive)" }}
        >
          <span className="codicon codicon-menu text-[18px]" />
        </button>

        {menuOpen && (
          <div
            className="absolute left-[42px] top-1 z-50 w-60 py-1 rounded-md shadow-2xl border text-xs"
            style={{
              backgroundColor: "var(--vsc-menu)",
              borderColor: "var(--vsc-border)",
              color: "var(--vsc-text)",
            }}
            onMouseLeave={() => setMenuOpen(false)}
          >
            <MenuRow label="New File..." shortcut="Ctrl+N" onClick={onNewFile} />
            <MenuRow label="Open File..." shortcut="Ctrl+P" onClick={onOpenQuickOpen} />
            <MenuRow label="Welcome" onClick={onOpenWelcome} />
            <div className="my-1 border-t border-[var(--vsc-border)]" />
            <MenuRow
              label="Command Palette..."
              shortcut="Ctrl+Shift+P"
              onClick={onOpenCommandPalette}
            />
            <MenuRow label="Primary Side Bar" shortcut="Ctrl+B" onClick={onToggleSidebar} />
            <MenuRow label="Panel" shortcut="Ctrl+J" onClick={onTogglePanel} />
            <div className="my-1 border-t border-[var(--vsc-border)]" />
            <MenuRow label="Run Active File" shortcut="Ctrl+Enter" onClick={onRun} />
            <MenuRow label="Color Theme..." onClick={onOpenThemePicker} />
          </div>
        )}

        {TOP_ITEMS.map(({ id, label, codicon }) => {
          const isActive = sidebarOpen && activeView === id;
          return (
            <button
              key={id}
              onClick={() => onSelectView(id)}
              title={label}
              className="relative w-full h-[40px] flex items-center justify-center transition-colors cursor-pointer"
              style={{
                color: isActive
                  ? "var(--vsc-activity-fg)"
                  : "var(--vsc-activity-inactive)",
              }}
            >
              {isActive && (
                <span
                  className="absolute left-0 top-1 bottom-1 w-[2px]"
                  style={{ backgroundColor: "var(--vsc-activity-fg)" }}
                />
              )}
              <span className={`codicon ${codicon} text-[22px]`} />
            </button>
          );
        })}
      </div>

      {/* Bottom Section: Account & Settings Gear */}
      <div className="w-full flex flex-col items-center gap-1 relative">
        <button
          onClick={onOpenWelcome}
          title="Accounts"
          className="w-full h-[40px] flex items-center justify-center cursor-pointer"
          style={{ color: "var(--vsc-activity-inactive)" }}
        >
          <span className="codicon codicon-account text-[22px]" />
        </button>
        <button
          onClick={() => {
            setGearOpen((o) => !o);
            setMenuOpen(false);
          }}
          title="Manage"
          className="relative w-full h-[40px] flex items-center justify-center transition-colors cursor-pointer"
          style={{
            color:
              sidebarOpen && activeView === "settings"
                ? "var(--vsc-activity-fg)"
                : "var(--vsc-activity-inactive)",
          }}
        >
          {sidebarOpen && activeView === "settings" && (
            <span
              className="absolute left-0 top-1 bottom-1 w-[2px]"
              style={{ backgroundColor: "var(--vsc-activity-fg)" }}
            />
          )}
          <span className="codicon codicon-settings-gear text-[22px]" />
        </button>

        {gearOpen && (
          <div
            className="absolute left-[42px] bottom-2 z-50 w-56 py-1 rounded-md shadow-2xl border text-xs"
            style={{
              backgroundColor: "var(--vsc-menu)",
              borderColor: "var(--vsc-border)",
              color: "var(--vsc-text)",
            }}
            onMouseLeave={() => setGearOpen(false)}
          >
            <MenuRow
              label="Command Palette..."
              shortcut="Ctrl+Shift+P"
              onClick={onOpenCommandPalette}
            />
            <MenuRow label="Settings" onClick={() => onSelectView("settings")} />
            <MenuRow label="Themes: Color Theme..." onClick={onOpenThemePicker} />
            <MenuRow label="Welcome" onClick={onOpenWelcome} />
          </div>
        )}
      </div>
    </aside>
  );
}
