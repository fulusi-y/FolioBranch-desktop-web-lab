import type { ExtensionValidation } from '../../contracts/common';
import { registerExtension } from '../registry';
import {
  extensionCompatibilityMessage,
  isExtensionCompatible,
} from '../version';
import type { ExtensionRecord } from '../types';
import {
  auditRecord,
  emitRecordsChanged,
  persistRecords,
  records,
  snapshotOf,
} from './recordStore';

/**
 * Swaps the installed manifest with the previous snapshot. The current version
 * becomes the new rollback target, so the operation is reversible (roll forward).
 */
export function rollbackExtension(id: string): ExtensionValidation {
  const record = records.get(id);
  if (!record) {
    return { ok: false, errors: ['扩展不存在。'], warnings: [] };
  }
  if (record.source === 'builtin') {
    return { ok: false, errors: ['内置扩展不支持回滚。'], warnings: [] };
  }
  const target = record.rollback;
  if (!target) {
    return { ok: false, errors: ['没有可回滚的上一版本。'], warnings: [] };
  }
  if (!isExtensionCompatible(target.manifest)) {
    return {
      ok: false,
      errors: [
        extensionCompatibilityMessage(target.manifest) ??
          '上一版本与当前应用不兼容。',
      ],
      warnings: [],
    };
  }

  const validation = registerExtension(target.manifest);
  if (!validation.ok) return validation;

  const declared = new Set(target.manifest.permissions);
  const granted = target.grantedPermissions.filter((permission) =>
    declared.has(permission),
  );
  const authorized = target.manifest.permissions.every((permission) =>
    granted.includes(permission),
  );
  const next: ExtensionRecord = {
    ...record,
    manifest: target.manifest,
    enabled: target.enabled && authorized,
    grantedPermissions: granted,
    updatedAt: Date.now(),
    rollback: snapshotOf(record),
  };
  records.set(id, next);
  persistRecords();
  auditRecord(
    'rollback',
    next,
    `v${record.manifest.version} ↔ v${target.manifest.version}`,
  );
  emitRecordsChanged();
  return {
    ...validation,
    warnings: authorized
      ? validation.warnings
      : [...validation.warnings, '回滚后的版本需要重新授权。'],
  };
}
