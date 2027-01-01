import type { WorkspaceSnapshot } from "../types/workspace";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class WorkspaceStore {
  constructor(
    private readonly storage: StorageLike,
    private readonly key = "veltrix.workspace.v1",
  ) {}

  load(): WorkspaceSnapshot | null {
    const raw = this.storage.getItem(this.key);
    if (!raw) return null;
    try {
      const value: unknown = JSON.parse(raw);
      if (!this.isSnapshot(value)) return null;
      return value;
    } catch {
      return null;
    }
  }

  save(snapshot: WorkspaceSnapshot): void {
    if (!this.isSnapshot(snapshot)) {
      throw new TypeError("Invalid VELTRIX workspace snapshot.");
    }
    this.storage.setItem(this.key, JSON.stringify(snapshot));
  }

  clear(): void {
    this.storage.removeItem(this.key);
  }

  private isSnapshot(value: unknown): value is WorkspaceSnapshot {
    if (!value || typeof value !== "object") return false;
    const candidate = value as Partial<WorkspaceSnapshot>;
    return candidate.version === 1 &&
      (candidate.activeId === null || typeof candidate.activeId === "number") &&
      Array.isArray(candidate.files) &&
      candidate.files.length <= 100 &&
      candidate.files.every(file =>
        !!file && typeof file.name === "string" &&
        typeof file.value === "string" && typeof file.language === "string"
      );
  }
}
