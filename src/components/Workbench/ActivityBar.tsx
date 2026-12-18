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
}

const TOP_ITEMS: { id: ActivityView; label: string; Icon: React.ElementType }[] = [
  { id: "explorer", label: "Explorer", Icon: Files },
  { id: "search", label: "Search", Icon: Search },
  { id: "lessons", label: "Class 12 Lessons", Icon: BookOpen },
  { id: "run", label: "Run & History", Icon: PlayCircle },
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
}: ActivityBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <aside
      className="w-[48px] flex flex-col justify-between items-center py-1 select-none shrink-0 relative"
      style={{ backgroundColor: "var(--vsc-activitybar)" }}
    >
      {/* Top Section: Hamburger + Views */}
      <div className="w-full flex flex-col items-center">
        <button
          onClick={() => setMenuOpen((o) => !o)}
          title="Menu"
          className="w-full h-10 flex items-center justify-center text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer"
        >
          <Menu className="w-5 h-5 stroke-[1.6]" />
        </button>

        {menuOpen && (
          <div
            className="absolute left-[48px] top-1 z-50 w-48 py-1 rounded-md shadow-xl border text-xs"
            style={{
              backgroundColor: "var(--vsc-card)",
              borderColor: "var(--vsc-border)",
              color: "var(--vsc-text)",
            }}
            onMouseLeave={() => setMenuOpen(false)}
          >
            <button
              onClick={() => {
                onNewFile();
                setMenuOpen(false);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-[var(--vsc-accent)] hover:text-white cursor-pointer"
            >
              New File...
            </button>
            <button
              onClick={() => {
                onOpenWelcome();
                setMenuOpen(false);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-[var(--vsc-accent)] hover:text-white cursor-pointer"
            >
              Welcome Page
            </button>
            <div className="my-1 border-t border-[var(--vsc-border)]" />
            <button
              onClick={() => {
                onRun();
                setMenuOpen(false);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-[var(--vsc-accent)] hover:text-white cursor-pointer"
            >
              Run Active File (Ctrl+Enter)
            </button>
            <button
              onClick={() => {
                onToggleTheme();
                setMenuOpen(false);
              }}
              className="w-full text-left px-3 py-1.5 hover:bg-[var(--vsc-accent)] hover:text-white cursor-pointer"
            >
              Toggle Dark / Light Theme
            </button>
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

      {/* Bottom Section: Account & Settings */}
      <div className="w-full flex flex-col items-center">
        <button
          onClick={onOpenWelcome}
          title="Learner Workspace"
          className="w-full h-11 flex items-center justify-center text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer"
        >
          <CircleUser className="w-[22px] h-[22px] stroke-[1.5]" />
        </button>
        <button
          onClick={() => onSelectView("settings")}
          title="Manage & DBMS Settings"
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
      </div>
    </aside>
  );
}
