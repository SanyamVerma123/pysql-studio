"use client";

import React from "react";

interface SecondarySidebarProps {
  width: number;
  onInsertSnippet: (snippet: string, lang: "python" | "sql") => void;
  onClose: () => void;
}

const SNIPPETS: {
  title: string;
  lang: "python" | "sql";
  summary: string;
  code: string;
}[] = [
  {
    title: "Text File Read/Write (.txt)",
    lang: "python",
    summary: "Modes: 'r' read, 'w' write, 'a' append",
    code: `with open("data.txt", "w") as f:\n    f.write("Hello Class 12!\\n")\n\nwith open("data.txt", "r") as f:\n    print(f.read())\n`,
  },
  {
    title: "CSV File Read/Write (.csv)",
    lang: "python",
    summary: "Use csv.writer & csv.reader with newline=''",
    code: `import csv\nwith open("items.csv", "w", newline="") as f:\n    csv.writer(f).writerows([["ID", "Item"], [1, "Pen"]])\n`,
  },
  {
    title: "Binary Pickle (.dat)",
    lang: "python",
    summary: "Modes: 'wb' dump, 'rb' load",
    code: `import pickle\nwith open("rec.dat", "wb") as f:\n    pickle.dump({"roll": 1, "name": "Aarav"}, f)\n`,
  },
  {
    title: "MySQL ALTER TABLE",
    lang: "sql",
    summary: "ADD / MODIFY / DROP column",
    code: `ALTER TABLE students ADD COLUMN email VARCHAR(80);\n`,
  },
  {
    title: "MySQL GROUP BY & HAVING",
    lang: "sql",
    summary: "Aggregate functions COUNT, AVG, MAX, SUM",
    code: `SELECT stream, COUNT(*) AS cnt, AVG(marks) AS avg_m\nFROM students\nGROUP BY stream\nHAVING AVG(marks) > 80;\n`,
  },
  {
    title: "Python + mysql.connector",
    lang: "python",
    summary: "Connect, execute SQL, fetchall, commit",
    code: `conn = get_connection()\ncursor = conn.cursor()\ncursor.execute("SELECT * FROM students")\nfor row in cursor.fetchall():\n    print(row)\ncursor.close()\nconn.close()\n`,
  },
];

export function SecondarySidebar({
  width,
  onInsertSnippet,
  onClose,
}: SecondarySidebarProps) {
  return (
    <aside
      className="flex flex-col select-none shrink-0 vsc-floating-card"
      style={{ backgroundColor: "var(--vsc-sidebar)", width: `${width}px` }}
    >
      <div className="h-[35px] px-3 flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-[var(--vsc-text-muted)] border-b border-[var(--vsc-border)] shrink-0">
        <span>Class 12 Reference</span>
        <button
          onClick={onClose}
          title="Close Secondary Side Bar (Ctrl+Alt+B)"
          className="p-1 rounded hover:bg-[var(--vsc-hover)] text-[var(--vsc-text-muted)] hover:text-[var(--vsc-text)] cursor-pointer"
        >
          <span className="codicon codicon-close" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-2 text-xs">
        <div className="text-[11px] text-[var(--vsc-text-muted)] px-1">
          Click any Class 12 cheat-sheet card below to insert into the editor.
        </div>
        {SNIPPETS.map((item) => (
          <button
            key={item.title}
            onClick={() => onInsertSnippet(item.code, item.lang)}
            className="w-full text-left p-2.5 rounded border border-[var(--vsc-border)] hover:border-[var(--vsc-focus-border)] transition-colors cursor-pointer"
            style={{ backgroundColor: "var(--vsc-editor)" }}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-[var(--vsc-text-bright)]">
                {item.title}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--vsc-button)] text-white uppercase">
                {item.lang}
              </span>
            </div>
            <div className="text-[11px] text-[var(--vsc-text-muted)] mt-1">
              {item.summary}
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
