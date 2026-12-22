import type { ExtensionManifest } from '../../contracts/manifest';
import type { ExtensionRecord } from '../types';
import { registerExtension } from '../registry';
import {
  extensionCompatibilityMessage,
  isExtensionCompatible,
} from '../version';
import type {
  InstallExtensionOptions,
  InstallExtensionResult,
} from './lifecycleTypes';
import {
  auditRecord,
  emitRecordsChanged,
  persistRecords,
  records,
  snapshotOf,
} from './recordStore';

/**
 * Installs or updates an extension. Built-ins are code-owned and never
 * persisted; local and marketplace records survive reloads.
 */
export function installExtension(
  manifest: ExtensionManifest,
  options: InstallExtensionOptions = {},
): InstallExtensionResult {
  const existing = records.get(manifest.id);
  const source = options.source ?? existing?.source ?? 'local';

  if (existing?.source === 'builtin' && source !== 'builtin') {
    return {
      ok: false,
      errors: ['内置扩展不能被外部包覆盖。'],
      warnings: [],
    };
  }
  if (existing && existing.source !== 'builtin' && source === 'builtin') {
    return {
      ok: false,
      errors: ['外部安装记录不能伪装成内置扩展。'],
      warnings: [],
    };
  }
  if (!isExtensionCompatible(manifest)) {
    return {
      ok: false,
      errors: [
        extensionCompatibilityMessage(manifest) ?? '扩展与当前版本不兼容。',
      ],
      warnings: [],
    };
  }

  const validation = registerExtension(manifest);
  if (!validation.ok) return validation;

  const declared = new Set(manifest.permissions);
  const requested =
    source === 'builtin'
      ? manifest.permissions
      : options.grantedPermissions ?? existing?.grantedPermissions ?? [];
  const granted = requested.filter((permission) => declared.has(permission));
  const missing = manifest.permissions.filter(
    (permission) => !granted.includes(permission),
  );

  const warnings = [...validation.warnings];
  if (missing.length > 0) {
    warnings.push(`尚未授权的权限：${missing.join('、')}。`);
  }

  const now = Date.now();
  const authorized = missing.length === 0;
  const changed =
    existing !== undefined &&
    JSON.stringify(existing.manifest) !== JSON.stringify(manifest);
  const rollback =
    existing && existing.source !== 'builtin'
      ? changed
        ? snapshotOf(existing)
        : existing.rollback
      : undefined;
  const record: ExtensionRecord = {
    manifest,
    source,
    enabled:
      options.enabled ??
      (existing ? existing.enabled && authorized : authorized),
    installedAt: existing?.installedAt ?? now,
    updatedAt: now,
    grantedPermissions: granted,
    required:
      source === 'builtin'
        ? (options.required ?? existing?.required ?? false)
        : false,
    rollback,
  };

  records.set(manifest.id, record);
  if (source !== 'builtin') persistRecords();
  auditRecord(
    existing ? 'update' : 'install',
    record,
    existing
      ? `v${existing.manifest.version} → v${manifest.version}`
      : `v${manifest.version}`,
  );
  emitRecordsChanged();

  return { ...validation, warnings, record };
}
