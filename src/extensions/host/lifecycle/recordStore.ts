import type { ExtensionPermission } from '../../contracts/permissions';
import type { ExtensionManifest } from '../../contracts/manifest';
import { recordExtensionAudit } from '../audit';
import { writeExtensionRecords } from '../store';
import type { ExtensionRecord, ExtensionSnapshot } from '../types';

export function missingPermissions(record: ExtensionRecord): ExtensionPermission[] {
  const granted = new Set(record.grantedPermissions);
  return record.manifest.permissions.filter(
    (permission) => !granted.has(permission),
  );
}

export function isRecordAuthorized(record: ExtensionRecord): boolean {
  return record.source === 'builtin' || missingPermissions(record).length === 0;
}

export const records = new Map<string, ExtensionRecord>();
const listeners = new Set<() => void>();
let recordsVersion = 0;

export function emitRecordsChanged(): void {
  recordsVersion += 1;
  for (const listener of listeners) listener();
}

export function persistRecords(): void {
  writeExtensionRecords(
    [...records.values()].filter((record) => record.source !== 'builtin'),
  );
}

export function snapshotOf(record: ExtensionRecord): ExtensionSnapshot {
  return {
    manifest: record.manifest,
    enabled: record.enabled,
    grantedPermissions: [...record.grantedPermissions],
    updatedAt: record.updatedAt,
  };
}

export function auditRecord(
  action: Parameters<typeof recordExtensionAudit>[0]['action'],
  record: ExtensionRecord,
  detail?: string,
): void {
  if (record.source === 'builtin') return;
  recordExtensionAudit({
    action,
    extensionId: record.manifest.id,
    extensionName: record.manifest.preview.label ?? record.manifest.name,
    source: record.source,
    detail,
  });
}

export function nextMissingPermissions(
  manifest: ExtensionManifest,
  granted: ExtensionPermission[],
): ExtensionPermission[] {
  const grantedSet = new Set(granted);
  return manifest.permissions.filter(
    (permission) => !grantedSet.has(permission),
  );
}

export function subscribeRecordsChanged(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getRecordsVersion(): number {
  return recordsVersion;
}
