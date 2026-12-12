import type {
  CategorizationRule,
  ColumnMapping,
  ExportFormatId,
  RawCsvFile,
  SavedPreset,
  TransformOptions,
} from './engine/types';

export interface WorkspaceSnapshot {
  files: RawCsvFile[];
  format: ExportFormatId;
  options: TransformOptions;
  mappingOverride: Partial<ColumnMapping>;
  activePresetId?: string;
}

const WORKSPACE_KEY = 'ledgerscrub.workspace.v1';
const PRESETS_KEY = 'ledgerscrub.presets.v1';
const RULES_KEY = 'ledgerscrub.rules.v1';

function safeGet(key: string): string | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / private mode failures
  }
}

function safeRemove(key: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export function loadWorkspaceSnapshot(): WorkspaceSnapshot | null {
  const raw = safeGet(WORKSPACE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as WorkspaceSnapshot;
    if (!Array.isArray(parsed.files)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveWorkspaceSnapshot(snapshot: WorkspaceSnapshot): void {
  safeSet(WORKSPACE_KEY, JSON.stringify(snapshot));
}

export function clearWorkspaceSnapshot(): void {
  safeRemove(WORKSPACE_KEY);
}

export function loadSavedPresets(): SavedPreset[] {
  const raw = safeGet(PRESETS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as SavedPreset[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSavedPresets(presets: SavedPreset[]): void {
  safeSet(PRESETS_KEY, JSON.stringify(presets));
}

export function loadCustomRules(fallback: CategorizationRule[]): CategorizationRule[] {
  const raw = safeGet(RULES_KEY);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as CategorizationRule[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveCustomRules(rules: CategorizationRule[]): void {
  safeSet(RULES_KEY, JSON.stringify(rules));
}
