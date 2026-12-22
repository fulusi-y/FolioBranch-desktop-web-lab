import type { ExtensionRecord, ExtensionSource } from './types';

const EXTENSIONS_STORAGE_KEY = 'gitkeep.extensions.v1';

const SOURCES: ExtensionSource[] = ['builtin', 'local', 'marketplace'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStoredRecord(value: unknown): value is ExtensionRecord {
  if (!isRecord(value)) return false;
  if (!isRecord(value.manifest)) return false;
  if (typeof value.manifest.id !== 'string') return false;
  if (!SOURCES.includes(value.source as ExtensionSource)) return false;
  if (typeof value.enabled !== 'boolean') return false;
  if (typeof value.installedAt !== 'number') return false;
  if (typeof value.updatedAt !== 'number') return false;
  return Array.isArray(value.grantedPermissions);
}

export function readExtensionRecords(): ExtensionRecord[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(EXTENSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isStoredRecord);
  } catch {
    return [];
  }
}

export function writeExtensionRecords(records: ExtensionRecord[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(EXTENSIONS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Persistence failure does not invalidate the in-memory installation.
  }
}

export const EXTENSION_RECORDS_STORAGE_KEY = EXTENSIONS_STORAGE_KEY;
