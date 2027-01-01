import type { EditorPreferences } from "../types/workspace";

export const DEFAULT_PREFERENCES: Readonly<EditorPreferences> = Object.freeze({
  theme: "vs-dark",
  fontSize: 14,
  tabSize: 4,
  wordWrap: "on",
  minimap: false,
});

export function normalizePreferences(input: Partial<EditorPreferences>): EditorPreferences {
  const fontSize = Number(input.fontSize ?? DEFAULT_PREFERENCES.fontSize);
  const tabSize = Number(input.tabSize ?? DEFAULT_PREFERENCES.tabSize);
  return {
    theme: input.theme === "vs" ? "vs" : "vs-dark",
    fontSize: Number.isFinite(fontSize) ? Math.min(32, Math.max(10, fontSize)) : 14,
    tabSize: [2, 4, 8].includes(tabSize) ? tabSize : 4,
    wordWrap: ["off", "on", "wordWrapColumn", "bounded"].includes(String(input.wordWrap))
      ? input.wordWrap ?? "on"
      : "on",
    minimap: Boolean(input.minimap),
  };
}

export class PreferencesStore {
  constructor(
    private readonly storage: Pick<Storage, "getItem" | "setItem">,
    private readonly key = "veltrix.preferences.v1",
  ) {}

  read(): EditorPreferences {
    try {
      const value: unknown = JSON.parse(this.storage.getItem(this.key) ?? "{}");
      return normalizePreferences(
        value && typeof value === "object" ? value as Partial<EditorPreferences> : {},
      );
    } catch {
      return { ...DEFAULT_PREFERENCES };
    }
  }

  write(value: Partial<EditorPreferences>): EditorPreferences {
    const normalized = normalizePreferences(value);
    this.storage.setItem(this.key, JSON.stringify(normalized));
    return normalized;
  }
}
