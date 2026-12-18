import type { WorkspaceFile } from "@/data/lessons";

interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (options: { batched: (text: string) => void }) => void;
  setStderr: (options: { batched: (text: string) => void }) => void;
  FS: {
    mkdirTree: (path: string) => void;
    chdir: (path: string) => void;
    writeFile: (path: string, data: string | Uint8Array) => void;
    readFile: (path: string, options?: { encoding?: "utf8" }) => string | Uint8Array;
    readdir: (path: string) => string[];
    stat: (path: string) => { mode: number };
    isDir: (mode: number) => boolean;
  };
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInterface>;
  }
}

const PYODIDE_CDN = "https://cdn.jsdelivr.net/pyodide/v0.27.2/full/";
let pyodidePromise: Promise<PyodideInterface> | null = null;

function loadPyodideScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Pyodide can only run in the browser."));
  }
  if (window.loadPyodide) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${PYODIDE_CDN}pyodide.js`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Failed to load Pyodide from CDN. Check your internet connection."));
    document.head.appendChild(script);
  });
}

export async function getPyodide(): Promise<PyodideInterface> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      await loadPyodideScript();
      if (!window.loadPyodide) {
        throw new Error("Pyodide loader not available on window.");
      }
      const pyodide = await window.loadPyodide({ indexURL: PYODIDE_CDN });
      pyodide.FS.mkdirTree("/workspace");
      pyodide.FS.chdir("/workspace");
      return pyodide;
    })();
  }
  return pyodidePromise;
}

export interface PythonRunResult {
  stdout: string;
  stderr: string;
  durationMs: number;
  updatedFiles: WorkspaceFile[];
}

function inferLanguage(filename: string): "python" | "sql" | "plaintext" {
  if (filename.endsWith(".py")) return "python";
  if (filename.endsWith(".sql")) return "sql";
  return "plaintext";
}

function isBinaryFilename(filename: string): boolean {
  return filename.endsWith(".dat") || filename.endsWith(".bin") || filename.endsWith(".pyc");
}

export async function runPythonInBrowser(
  code: string,
  workspaceFiles: WorkspaceFile[]
): Promise<PythonRunResult> {
  const start = performance.now();
  const pyodide = await getPyodide();

  const stdoutLines: string[] = [];
  const stderrLines: string[] = [];

  pyodide.setStdout({
    batched: (text: string) => stdoutLines.push(text),
  });
  pyodide.setStderr({
    batched: (text: string) => stderrLines.push(text),
  });

  // Sync current workspace files into Pyodide's /workspace
  pyodide.FS.mkdirTree("/workspace");
  pyodide.FS.chdir("/workspace");
  for (const file of workspaceFiles) {
    if (!file.isBinary) {
      pyodide.FS.writeFile(`/workspace/${file.name}`, file.content);
    }
  }

  try {
    await pyodide.runPythonAsync(code);
  } catch (err) {
    stderrLines.push(err instanceof Error ? err.message : String(err));
  }

  // Read /workspace back so newly created files (.txt, .csv, .dat) appear in Explorer
  const existingMap = new Map(workspaceFiles.map((f) => [f.name, f]));
  const updatedFiles: WorkspaceFile[] = [];

  for (const entry of pyodide.FS.readdir("/workspace")) {
    if (entry === "." || entry === "..") continue;
    const fullPath = `/workspace/${entry}`;
    const stat = pyodide.FS.stat(fullPath);
    if (pyodide.FS.isDir(stat.mode)) continue;

    const prev = existingMap.get(entry);
    if (isBinaryFilename(entry)) {
      const bytes = pyodide.FS.readFile(fullPath) as Uint8Array;
      const preview = Array.from(bytes.slice(0, 64))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join(" ");
      updatedFiles.push({
        name: entry,
        language: "plaintext",
        isBinary: true,
        content: `[Binary file: ${entry} — ${bytes.length} bytes]\nHex preview (first 64 bytes):\n${preview}`,
      });
    } else {
      const text = pyodide.FS.readFile(fullPath, { encoding: "utf8" }) as string;
      updatedFiles.push({
        name: entry,
        language: prev?.language ?? inferLanguage(entry),
        content: text,
      });
    }
  }

  return {
    stdout: stdoutLines.join("\n"),
    stderr: stderrLines.join("\n"),
    durationMs: Math.round(performance.now() - start),
    updatedFiles,
  };
}
