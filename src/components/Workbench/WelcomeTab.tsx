"use client";

import React from "react";
import { APP_NAME } from "@/lib/config";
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
      className="h-full w-full overflow-y-auto flex flex-col justify-between px-5 sm:px-10 py-6 sm:py-12 select-none"
      style={{ backgroundColor: "var(--vsc-editor)" }}
    >
      <div className="max-w-[820px] w-full mx-auto my-auto">
        <div className="mb-7">
          <h1
            className="text-[28px] sm:text-[36px] font-semibold leading-tight tracking-tight"
            style={{ color: "var(--vsc-text-bright)" }}
          >
            {APP_NAME}
          </h1>
          <p
            className="text-[15px] sm:text-[18px] font-medium mt-1"
            style={{ color: "var(--vsc-text-muted)" }}
          >
            Editing evolved — Class 12 Python &amp; MySQL
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
          {/* Left Column: Start + Recent */}
          <div className="space-y-7">
            <div>
              <h2
                className="text-[15px] font-semibold mb-3"
                style={{ color: "var(--vsc-text-bright)" }}
              >
                Start
              </h2>
              <div className="space-y-2.5 text-[13px] font-medium">
                <button
                  onClick={onNewFile}
                  className="flex items-center gap-2 hover:underline cursor-pointer py-0.5"
                  style={{ color: "var(--vsc-link)" }}
                >
                  <span className="codicon codicon-new-file text-[16px]" />
                  <span>New File...</span>
                </button>
                <button
                  onClick={() => onOpenFile("main.py")}
                  className="flex items-center gap-2 hover:underline cursor-pointer py-0.5"
                  style={{ color: "var(--vsc-link)" }}
                >
                  <span className="codicon codicon-go-to-file text-[16px]" />
                  <span>Open Python Practice...</span>
                </button>
                <button
                  onClick={() => onOpenFile("practice.sql")}
                  className="flex items-center gap-2 hover:underline cursor-pointer py-0.5"
                  style={{ color: "var(--vsc-link)" }}
                >
                  <span className="codicon codicon-folder-opened text-[16px]" />
                  <span>Open MySQL Practice...</span>
                </button>
                <button
                  onClick={() => onOpenFile("file_handling.py")}
                  className="flex items-center gap-2 hover:underline cursor-pointer py-0.5"
                  style={{ color: "var(--vsc-link)" }}
                >
                  <span className="codicon codicon-repo text-[16px]" />
                  <span>Open File Handling Lab...</span>
                </button>
              </div>
            </div>

            <div>
              <h2
                className="text-[15px] font-semibold mb-3"
                style={{ color: "var(--vsc-text-bright)" }}
              >
                Recent
              </h2>
              <div className="space-y-2 text-[13px] font-medium">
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
                      className="text-[12px] font-normal"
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
              className="text-[15px] font-semibold mb-3"
              style={{ color: "var(--vsc-text-bright)" }}
            >
              Walkthroughs
            </h2>
            <div className="space-y-2.5">
              {starterLessons.map((lesson, idx) => (
                <button
                  key={lesson.id}
                  onClick={() => onLoadLesson(lesson)}
                  className="w-full text-left p-3.5 rounded-[6px] border transition-colors hover:border-[var(--vsc-focus-border)] cursor-pointer flex items-start gap-3"
                  style={{
                    backgroundColor: "var(--vsc-card)",
                    borderColor: "var(--vsc-border)",
                  }}
                >
                  {idx === 0 ? (
                    <span
                      className="w-[20px] h-[20px] rounded-[4px] flex items-center justify-center shrink-0 mt-0.5 text-white"
                      style={{ backgroundColor: "var(--vsc-accent)" }}
                    >
                      <span className="codicon codicon-star-full text-[12px]" />
                    </span>
                  ) : (
                    <span
                      className="codicon codicon-lightbulb text-[18px] shrink-0 mt-0.5"
                      style={{ color: "var(--vsc-link)" }}
                    />
                  )}
                  <div className="min-w-0">
                    <div
                      className="text-[13px] font-semibold truncate"
                      style={{ color: "var(--vsc-text-bright)" }}
                    >
                      {lesson.title}
                    </div>
                    <div
                      className="text-[12px] font-normal mt-0.5 line-clamp-2"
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
      <div className="mt-8 flex flex-col items-center gap-1.5 text-[12px] font-medium text-center">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={showOnStartup}
            onChange={(e) => onToggleShowOnStartup(e.target.checked)}
            className="accent-[#007acc] w-3.5 h-3.5 cursor-pointer"
          />
          <span style={{ color: "var(--vsc-text)" }}>
            Show welcome page on startup
          </span>
        </label>
        <span style={{ color: "var(--vsc-text-muted)" }}>
          Python runs locally in your browser (Pyodide WASM) &amp; MySQL connects to TiDB Cloud.
        </span>
      </div>
    </div>
  );
}
