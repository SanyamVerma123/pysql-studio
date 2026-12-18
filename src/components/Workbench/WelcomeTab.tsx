"use client";

import React from "react";
import {
  FilePlus,
  FileCode2,
  Database,
  FolderOpen,
  Star,
  Lightbulb,
} from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/lib/config";
import type { LessonItem, WorkspaceFile } from "@/data/lessons";

interface WelcomeTabProps {
  recentFiles: WorkspaceFile[];
  lessons: LessonItem[];
  showOnStartup: boolean;
  onToggleShowOnStartup: (val: boolean) => void;
  onNewFile: () => void;
  onOpenFile: (name: string) => void;
  onLoadLesson: (lesson: LessonItem) => void;
}

export function WelcomeTab({
  recentFiles,
  lessons,
  showOnStartup,
  onToggleShowOnStartup,
  onNewFile,
  onOpenFile,
  onLoadLesson,
}: WelcomeTabProps) {
  const starterLessons = [
    lessons[0], // Text files
    lessons[4], // MySQL DDL
    lessons[6], // Python + MySQL
  ].filter(Boolean);

  return (
    <div
      className="h-full w-full overflow-y-auto flex flex-col justify-between px-8 py-10 select-none"
      style={{ backgroundColor: "var(--vsc-editor)" }}
    >
      <div className="max-w-4xl w-full mx-auto my-auto">
        <div className="mb-8">
          <h1
            className="text-3xl font-normal tracking-tight"
            style={{ color: "var(--vsc-text-bright)" }}
          >
            {APP_NAME}
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--vsc-text-muted)" }}>
            {APP_TAGLINE}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Left Column: Start + Recent */}
          <div className="space-y-8">
            <div>
              <h2
                className="text-base font-normal mb-3"
                style={{ color: "var(--vsc-text-bright)" }}
              >
                Start
              </h2>
              <div className="space-y-2 text-[13px]">
                <button
                  onClick={onNewFile}
                  className="flex items-center gap-2 hover:underline cursor-pointer"
                  style={{ color: "var(--vsc-link)" }}
                >
                  <FilePlus className="w-4 h-4 shrink-0" />
                  <span>New File...</span>
                </button>
                <button
                  onClick={() => onOpenFile("main.py")}
                  className="flex items-center gap-2 hover:underline cursor-pointer"
                  style={{ color: "var(--vsc-link)" }}
                >
                  <FileCode2 className="w-4 h-4 shrink-0" />
                  <span>Open Python Practice (main.py)...</span>
                </button>
                <button
                  onClick={() => onOpenFile("practice.sql")}
                  className="flex items-center gap-2 hover:underline cursor-pointer"
                  style={{ color: "var(--vsc-link)" }}
                >
                  <Database className="w-4 h-4 shrink-0" />
                  <span>Open MySQL Practice (practice.sql)...</span>
                </button>
                <button
                  onClick={() => onOpenFile("file_handling.py")}
                  className="flex items-center gap-2 hover:underline cursor-pointer"
                  style={{ color: "var(--vsc-link)" }}
                >
                  <FolderOpen className="w-4 h-4 shrink-0" />
                  <span>Open File Handling Lab...</span>
                </button>
              </div>
            </div>

            <div>
              <h2
                className="text-base font-normal mb-3"
                style={{ color: "var(--vsc-text-bright)" }}
              >
                Recent
              </h2>
              <div className="space-y-1.5 text-[13px]">
                {recentFiles.slice(0, 5).map((file) => (
                  <div key={file.name} className="flex items-center gap-2">
                    <button
                      onClick={() => onOpenFile(file.name)}
                      className="hover:underline cursor-pointer"
                      style={{ color: "var(--vsc-link)" }}
                    >
                      {file.name}
                    </button>
                    <span
                      className="text-xs"
                      style={{ color: "var(--vsc-text-muted)" }}
                    >
                      /pysql-workspace
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Walkthroughs */}
          <div>
            <h2
              className="text-base font-normal mb-3"
              style={{ color: "var(--vsc-text-bright)" }}
            >
              Walkthroughs
            </h2>
            <div className="space-y-2.5">
              {starterLessons.map((lesson, idx) => (
                <button
                  key={lesson.id}
                  onClick={() => onLoadLesson(lesson)}
                  className="w-full text-left p-3.5 rounded-md border transition-colors hover:border-[var(--vsc-focus-border)] cursor-pointer flex items-start gap-3"
                  style={{
                    backgroundColor: "var(--vsc-card)",
                    borderColor: "var(--vsc-border)",
                  }}
                >
                  {idx === 0 ? (
                    <span
                      className="w-5 h-5 rounded flex items-center justify-center shrink-0 mt-0.5 text-white"
                      style={{ backgroundColor: "var(--vsc-accent)" }}
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                    </span>
                  ) : (
                    <Lightbulb
                      className="w-5 h-5 shrink-0 mt-0.5"
                      style={{ color: "var(--vsc-link)" }}
                    />
                  )}
                  <div className="min-w-0">
                    <div
                      className="text-[13px] font-medium truncate"
                      style={{ color: "var(--vsc-text-bright)" }}
                    >
                      {lesson.title}
                    </div>
                    <div
                      className="text-xs mt-0.5 line-clamp-2"
                      style={{ color: "var(--vsc-text-muted)" }}
                    >
                      {lesson.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Checkbox */}
      <div className="mt-8 flex flex-col items-center gap-1.5 text-xs">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showOnStartup}
            onChange={(e) => onToggleShowOnStartup(e.target.checked)}
            className="accent-[#0078d4] w-3.5 h-3.5 cursor-pointer"
          />
          <span style={{ color: "var(--vsc-text)" }}>
            Show welcome page on startup
          </span>
        </label>
        <span style={{ color: "var(--vsc-text-muted)" }}>
          All Python file handling runs locally in your browser via WebAssembly.
        </span>
      </div>
    </div>
  );
}
