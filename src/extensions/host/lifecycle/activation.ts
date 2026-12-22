import { recordExtensionAudit } from '../audit';
import { setBuiltinEnabled } from '../builtinState';
import {
  extensionCompatibilityMessage,
  isExtensionCompatible,
} from '../version';
import type { ExtensionActivationIssue } from './lifecycleTypes';
import {
  auditRecord,
  emitRecordsChanged,
  isRecordAuthorized,
  missingPermissions,
  persistRecords,
  records,
} from './recordStore';

export function getExtensionActivationIssue(
  id: string,
): ExtensionActivationIssue | null {
  const record = records.get(id);
  if (!record) return { kind: 'compatibility', message: '扩展不存在。' };
  if (!isExtensionCompatible(record.manifest)) {
    return {
      kind: 'compatibility',
      message:
        extensionCompatibilityMessage(record.manifest) ?? '扩展与当前版本不兼容。',
    };
  }
  const missing = missingPermissions(record);
  if (missing.length > 0) {
    return {
      kind: 'permission',
      message: `需要授权：${missing.join('、')}。`,
      permissions: missing,
    };
  }
  return null;
}

export function isExtensionAuthorized(id: string): boolean {
  const record = records.get(id);
  return Boolean(record && isRecordAuthorized(record));
}

export function setExtensionEnabled(id: string, enabled: boolean): boolean {
  const record = records.get(id);
  if (!record) return false;
  if (record.source === 'builtin' && record.required) return false;
  if (enabled && getExtensionActivationIssue(id) !== null) return false;
  if (record.enabled === enabled) return true;

  const next = {
    ...record,
    enabled,
    updatedAt: Date.now(),
  };
  records.set(id, next);
  if (record.source === 'builtin') {
    setBuiltinEnabled(id, enabled);
    recordExtensionAudit({
      action: enabled ? 'enable' : 'disable',
      extensionId: record.manifest.id,
      extensionName: record.manifest.preview.label ?? record.manifest.name,
      source: 'builtin',
    });
  } else {
    persistRecords();
    auditRecord(enabled ? 'enable' : 'disable', next);
  }
  emitRecordsChanged();
  return true;
}
