/** Shared contracts for VELTRIX workspace persistence. */
export interface WorkspaceFile {
  name: string;
  value: string;
  language: string;
}

export interface WorkspaceSnapshot {
  version: 1;
  activeId: number | null;
  files: WorkspaceFile[];
}

export interface EditorPreferences {
  theme: "vs" | "vs-dark";
  fontSize: number;
  tabSize: number;
  wordWrap: "off" | "on" | "wordWrapColumn" | "bounded";
  minimap: boolean;
}

export type WorkspaceEvent =
  | { type: "file-added"; file: WorkspaceFile }
  | { type: "file-removed"; name: string }
  | { type: "workspace-restored"; fileCount: number };
