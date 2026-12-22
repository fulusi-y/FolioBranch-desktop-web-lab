import type { ExtensionRecord } from '../types';
import { registerExtension, unregisterExtension } from '../registry';
import {
  extensionCompatibilityMessage,
  isExtensionCompatible,
} from '../version';
import {
  emitRecordsChanged,
  persistRecords,
  records,
} from './recordStore';

/**
 * Restores persisted records during bootstrap. Invalid manifests are skipped
 * and the cleaned set is written back so a corrupted entry cannot brick boot.
 */
export function hydrateExtensionRecords(
  stored: ExtensionRecord[],
): string[] {
  const issues: string[] = [];
  const next = new Map<string, ExtensionRecord>();

  for (const [id, record] of records) {
    if (record.source === 'builtin') continue;
    records.delete(id);
    unregisterExtension(id);
  }

  for (const entry of stored) {
    if (entry.source === 'builtin') {
      issues.push(`${entry.manifest.id}: 内置扩展记录被忽略。`);
      continue;
    }
    if (records.get(entry.manifest.id)?.source === 'builtin') {
      issues.push(`${entry.manifest.id}: 不能覆盖内置扩展。`);
      continue;
    }

    const validation = registerExtension(entry.manifest);
    if (!validation.ok) {
      issues.push(
        `${entry.manifest.id}: ${validation.errors.join(' ')}`,
      );
      continue;
    }

    const declared = new Set(entry.manifest.permissions);
    const compatible = isExtensionCompatible(entry.manifest);
    const granted = entry.grantedPermissions.filter((permission) =>
      declared.has(permission),
    );
    const authorized = entry.manifest.permissions.every((permission) =>
      granted.includes(permission),
    );
    if (!compatible) {
      issues.push(
        `${entry.manifest.id}: ${
          extensionCompatibilityMessage(entry.manifest) ?? '与当前版本不兼容'
        }`,
      );
    }
    const previous = entry.rollback;
    const rollback = previous
      ? {
          manifest: previous.manifest,
          enabled: previous.enabled,
          grantedPermissions: previous.grantedPermissions.filter(
            (permission) =>
              previous.manifest.permissions.includes(permission),
          ),
          updatedAt: previous.updatedAt,
        }
      : undefined;
    next.set(entry.manifest.id, {
      manifest: entry.manifest,
      source: entry.source === 'marketplace' ? 'marketplace' : 'local',
      enabled: entry.enabled && compatible && authorized,
      installedAt: entry.installedAt,
      updatedAt: entry.updatedAt,
      grantedPermissions: granted,
      rollback,
    });
  }

  for (const [id, record] of next) {
    records.set(id, record);
  }

  persistRecords();
  emitRecordsChanged();
  return issues;
}
