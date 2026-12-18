"use client";

import React, { useMemo } from "react";
import { FileCode2, Database, FileText, Terminal, Sparkles } from "lucide-react";
import type { LessonItem, WorkspaceFile } from "@/data/lessons";

export interface PaletteCommand {
  id: string;
  label: string;
  shortcut?: string;
  action: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  query: string;
  files: WorkspaceFile[];
  lessons: LessonItem[];
  commands: PaletteCommand[];
  onChangeQuery: (q: string) => void;
  onSelectFile: (name: string) => void;
  onSelectLesson: (lesson: LessonItem) => void;
  onClose: () => void;
}

function FileIcon({ name }: { name: string }) {
  if (name.endsWith(".py")) {
    return <FileCode2 className="w-3.5 h-3.5 text-[#3794ff] shrink-0" />;
  }
  if (name.endsWith(".sql")) {
    return <Database className="w-3.5 h-3.5 text-[#e3b341] shrink-0" />;
  }
  return <FileText className="w-3.5 h-3.5 text-[#8b949e] shrink-0" />;
}

export function CommandPalette({
  open,
  query,
  files,
  lessons,
  commands,
  onChangeQuery,
  onSelectFile,
  onSelectLesson,
  onClose,
}: CommandPaletteProps) {
  const isCommandMode = query.startsWith(">");
  const filterText = (isCommandMode ? query.slice(1) : query).trim().toLowerCase();

  const filteredCommands = useMemo(() => {
    if (!isCommandMode) return [];
    return commands.filter((c) => c.label.toLowerCase().includes(filterText));
  }, [commands, filterText, isCommandMode]);

  const filteredFiles = useMemo(() => {
    if (isCommandMode) return [];
    return files.filter((f) => f.name.toLowerCase().includes(filterText));
  }, [files, filterText, isCommandMode]);

  const filteredLessons = useMemo(() => {
    if (isCommandMode) return [];
    return lessons.filter((l) => l.title.toLowerCase().includes(filterText));
  }, [lessons, filterText, isCommandMode]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[42px] bg-black/35"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[600px] mx-4 rounded-md border shadow-2xl overflow-hidden"
        style={{
          backgroundColor: "var(--vsc-menu)",
          borderColor: "var(--vsc-border)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-1.5 border-b border-[var(--vsc-border)]">
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => onChangeQuery(e.target.value)}
            placeholder="Search files by name (type '>' for commands)"
            className="w-full px-2.5 py-1.5 text-xs rounded bg-[var(--vsc-input)] border border-[var(--vsc-focus-border)] text-[var(--vsc-text-bright)] outline-none"
          />
        </div>

        <div className="max-h-[320px] overflow-y-auto py-1 text-xs">
          {isCommandMode ? (
            filteredCommands.length === 0 ? (
              <div className="px-3 py-2 text-[var(--vsc-text-muted)]">
                No matching commands
              </div>
            ) : (
              filteredCommands.map((cmd) => (
                <button
                  key={cmd.id}
                  onClick={() => {
                    cmd.action();
                    onClose();
                  }}
                  className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-[var(--vsc-selection)] hover:text-[var(--vsc-text-bright)] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Terminal className="w-3.5 h-3.5 text-[var(--vsc-text-muted)]" />
                    <span>{cmd.label}</span>
                  </span>
                  {cmd.shortcut && (
                    <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-[var(--vsc-input)] border border-[var(--vsc-border)] text-[var(--vsc-text-muted)]">
                      {cmd.shortcut}
                    </kbd>
                  )}
                </button>
              ))
            )
          ) : (
            <>
              {filteredFiles.map((f) => (
                <button
                  key={f.name}
                  onClick={() => {
                    onSelectFile(f.name);
                    onClose();
                  }}
                  className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-[var(--vsc-selection)] hover:text-[var(--vsc-text-bright)] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <FileIcon name={f.name} />
                    <span>{f.name}</span>
                  </span>
                  <span className="text-[11px] text-[var(--vsc-text-muted)]">
                    /pysql-workspace
                  </span>
                </button>
              ))}
              {filteredLessons.map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    onSelectLesson(l);
                    onClose();
                  }}
                  className="w-full text-left px-3 py-1.5 flex items-center justify-between hover:bg-[var(--vsc-selection)] hover:text-[var(--vsc-text-bright)] cursor-pointer"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Sparkles className="w-3.5 h-3.5 text-[#3794ff] shrink-0" />
                    <span className="truncate">{l.title}</span>
                  </span>
                  <span className="text-[10px] text-[var(--vsc-text-muted)] ml-2 shrink-0">
                    Lesson
                  </span>
                </button>
              ))}
              {filteredFiles.length === 0 && filteredLessons.length === 0 && (
                <div className="px-3 py-2 text-[var(--vsc-text-muted)]">
                  No matching files or lessons
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
