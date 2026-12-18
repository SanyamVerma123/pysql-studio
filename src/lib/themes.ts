export type ThemeId =
  | "dark-plus"
  | "dark-modern"
  | "light-plus"
  | "light-modern"
  | "monokai"
  | "abyss";

export interface VscodeThemeOption {
  id: ThemeId;
  label: string;
  isDark: boolean;
  monacoTheme: string;
}

export const VSCODE_THEMES: VscodeThemeOption[] = [
  { id: "dark-plus", label: "Dark+ (default dark)", isDark: true, monacoTheme: "vs-dark" },
  { id: "dark-modern", label: "Dark Modern", isDark: true, monacoTheme: "dark-modern" },
  { id: "monokai", label: "Monokai", isDark: true, monacoTheme: "monokai" },
  { id: "abyss", label: "Abyss", isDark: true, monacoTheme: "abyss" },
  { id: "light-plus", label: "Light+ (default light)", isDark: false, monacoTheme: "light" },
  { id: "light-modern", label: "Light Modern", isDark: false, monacoTheme: "light" },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function registerCustomMonacoThemes(monaco: any) {
  monaco.editor.defineTheme("dark-modern", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#1f1f1f",
      "editor.foreground": "#cccccc",
      "editorLineNumber.foreground": "#6e7681",
      "editor.lineHighlightBackground": "#2a2d2e",
    },
  });

  monaco.editor.defineTheme("monokai", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "75715e" },
      { token: "keyword", foreground: "f92672" },
      { token: "string", foreground: "e6db74" },
      { token: "number", foreground: "ae81ff" },
      { token: "identifier", foreground: "f8f8f2" },
    ],
    colors: {
      "editor.background": "#272822",
      "editor.foreground": "#f8f8f2",
      "editor.lineHighlightBackground": "#3e3d32",
      "editor.selectionBackground": "#49483e",
    },
  });

  monaco.editor.defineTheme("abyss", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "384887" },
      { token: "keyword", foreground: "225588" },
      { token: "string", foreground: "22aa44" },
      { token: "number", foreground: "f280d0" },
    ],
    colors: {
      "editor.background": "#000c18",
      "editor.foreground": "#6688cc",
      "editor.lineHighlightBackground": "#082050",
      "editor.selectionBackground": "#770811",
    },
  });
}
