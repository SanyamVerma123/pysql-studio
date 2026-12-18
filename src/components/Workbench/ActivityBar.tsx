"use client";

import React, { useState } from "react";
import {
  Menu,
  Files,
  Search,
  BookOpen,
  PlayCircle,
  Database,
  CircleUser,
  Settings,
} from "lucide-react";
import type { ActivityView } from "./types";

interface ActivityBarProps {
  activeView: ActivityView;
  sidebarOpen: boolean;
  onSelectView: (view: ActivityView) => void;
  onNewFile: () => void;
  onRun: () => void;
  onOpenWelcome: () => void;
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
  onTogglePanel: () => void;
  onOpenCommandPalette: () => void;
  onOpenQuickOpen: () => void;
}

const TOP_ITEMS: { id: ActivityView; label: string; Icon: React.ElementType }[] = [
  { id: "explorer", label: "Explorer (Ctrl+Shift+E)", Icon: Files },
  { id: "search", label: "Search (Ctrl+Shift+F)", Icon: Search },
  { id: "lessons", label: "Class 12 Lessons", Icon: BookOpen },
  { id: "run", label: "Run and Debug (F5)", Icon: PlayCircle },
  { id: "database", label: "MySQL Explorer", Icon: Database },
];

export function ActivityBar({
  activeView,
  sidebarOpen,
  onSelectView,
  onNewFile,
  onRun,
  onOpenWelcome,
  onToggleTheme,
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
      className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-[var(--vsc-accent)] hover:text-white cursor-pointer"
    >
      <span>{label}</span>
      {shortcut && <span className="text-[11px] opacity-70 ml-4">{shortcut}</span>}
    </button>
  );

  return (
    <aside
      className="w-[48px] flex flex-col justify-between items-center py-1 select-none shrink-0 relative"
      style={{ backgroundColor: "var(--vsc-activitybar)" }}
    >
      {/* Top Section: Hamburger + Views */}
      <div className="w-full flex flex-col items-center">
        <button
          onClick={() => {
            setMenuOpen((o) => !o);
            setGearOpen(false);
          }}
          title="Application Menu"
          className="w-full h-10 flex items-center justify-center text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer"
        >
          <Menu className="w-5 h-5 stroke-[1.6]" />
        </button>

        {menuOpen && (
          <div
            className="absolute left-[48px] top-1 z-50 w-60 py-1 rounded-md shadow-2xl border text-xs"
            style={{
              backgroundColor: "var(--vsc-menu)",
              borderColor: "var(--vsc-border)",
              color: "var(--vsc-text)",
            }}
            onMouseLeave={() => setMenuOpen(false)}
          >
            <MenuRow label="New File..." shortcut="Ctrl+N" onClick={onNewFile} />
            <MenuRow label="Open File..." shortcut="Ctrl+P" onClick={onOpenQuickOpen} />
            <MenuRow label="Welcome Page" onClick={onOpenWelcome} />
            <div className="my-1 border-t border-[var(--vsc-border)]" />
            <MenuRow
              label="Command Palette..."
              shortcut="Ctrl+Shift+P"
              onClick={onOpenCommandPalette}
            />
            <MenuRow label="Toggle Side Bar" shortcut="Ctrl+B" onClick={onToggleSidebar} />
            <MenuRow label="Toggle Terminal Panel" shortcut="Ctrl+J" onClick={onTogglePanel} />
            <div className="my-1 border-t border-[var(--vsc-border)]" />
            <MenuRow label="Run Active File" shortcut="Ctrl+Enter" onClick={onRun} />
            <MenuRow label="Color Theme (Dark / Light)" onClick={onToggleTheme} />
          </div>
        )}

        {TOP_ITEMS.map(({ id, label, Icon }) => {
          const isActive = sidebarOpen && activeView === id;
          return (
            <button
              key={id}
              onClick={() => onSelectView(id)}
              title={label}
              className={`relative w-full h-11 flex items-center justify-center transition-colors cursor-pointer ${
                isActive
                  ? "text-[var(--vsc-text-bright)]"
                  : "text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)]"
              }`}
            >
              {isActive && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[2px]"
                  style={{ backgroundColor: "var(--vsc-text-bright)" }}
                />
              )}
              <Icon className="w-[22px] h-[22px] stroke-[1.5]" />
            </button>
          );
        })}
      </div>

      {/* Bottom Section: Account & Settings Gear */}
      <div className="w-full flex flex-col items-center relative">
        <button
          onClick={onOpenWelcome}
          title="Accounts (Class 12 Learner)"
          className="w-full h-11 flex items-center justify-center text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer"
        >
          <CircleUser className="w-[22px] h-[22px] stroke-[1.5]" />
        </button>
        <button
          onClick={() => {
            setGearOpen((o) => !o);
            setMenuOpen(false);
          }}
          title="Manage"
          className={`relative w-full h-11 flex items-center justify-center transition-colors cursor-pointer ${
            sidebarOpen && activeView === "settings"
              ? "text-[var(--vsc-text-bright)]"
              : "text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)]"
          }`}
        >
          {sidebarOpen && activeView === "settings" && (
            <span
              className="absolute left-0 top-1.5 bottom-1.5 w-[2px]"
              style={{ backgroundColor: "var(--vsc-text-bright)" }}
            />
          )}
          <Settings className="w-[22px] h-[22px] stroke-[1.5]" />
        </button>

        {gearOpen && (
          <div
            className="absolute left-[48px] bottom-2 z-50 w-56 py-1 rounded-md shadow-2xl border text-xs"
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
            <MenuRow label="Color Theme (Dark / Light)" onClick={onToggleTheme} />
            <MenuRow label="Welcome" onClick={onOpenWelcome} />
          </div>
        )}
      </div>
    </aside>
  );
}
