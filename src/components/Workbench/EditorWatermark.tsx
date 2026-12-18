"use client";

import React from "react";
import { Code2 } from "lucide-react";

interface EditorWatermarkProps {
  onOpenCommandPalette: () => void;
  onOpenSearch: () => void;
  onOpenQuickOpen: () => void;
  onOpenWelcome: () => void;
}

export function EditorWatermark({
  onOpenCommandPalette,
  onOpenSearch,
  onOpenQuickOpen,
  onOpenWelcome,
}: EditorWatermarkProps) {
  const entries = [
    {
      icon: "codicon-terminal",
      label: "Show All Commands",
      keys: ["Ctrl", "Shift", "P"],
      onClick: onOpenCommandPalette,
    },
    {
      icon: "codicon-search",
      label: "Find in Files",
      keys: ["Ctrl", "Shift", "F"],
      onClick: onOpenSearch,
    },
    {
      icon: "codicon-go-to-file",
      label: "Go to File",
      keys: ["Ctrl", "P"],
      onClick: onOpenQuickOpen,
    },
    {
      icon: "codicon-sparkle",
      label: "Open Welcome Page",
      keys: ["Welcome"],
      onClick: onOpenWelcome,
    },
  ];

  return (
    <div
      className="h-full w-full flex flex-col items-center justify-center select-none px-6"
      style={{ backgroundColor: "var(--vsc-editor)" }}
    >
      {/* Letterpress Watermark matching vscode.dev */}
      <div className="mb-8 opacity-[0.14]">
        <Code2 className="w-44 h-44 stroke-[1.4]" />
      </div>

      {/* Shortcut Table matching vscode.dev */}
      <div className="w-full max-w-[340px] space-y-2.5 text-[13px]">
        {entries.map((entry) => (
          <button
            key={entry.label}
            onClick={entry.onClick}
            className="w-full flex items-center justify-between text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] transition-colors cursor-pointer py-0.5"
          >
            <span className="flex items-center gap-2.5">
              <span className={`codicon ${entry.icon} text-[14px]`} />
              <span>{entry.label}</span>
            </span>
            <span className="flex items-center gap-1">
              {entry.keys.map((k, i) => (
                <React.Fragment key={k}>
                  {i > 0 && <span className="text-[11px] opacity-70">+</span>}
                  <kbd className="vsc-kbd">{k}</kbd>
                </React.Fragment>
              ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
