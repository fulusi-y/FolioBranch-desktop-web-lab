import type { ExtensionPermission } from '../../contracts/permissions';
import type { ExtensionRecord } from '../types';
import {
  auditRecord,
  emitRecordsChanged,
  nextMissingPermissions,
  persistRecords,
  records,
} from './recordStore';

export function grantExtensionPermissions(
  id: string,
  permissions?: ExtensionPermission[],
): boolean {
  const record = records.get(id);
  if (!record || record.source === 'builtin') return false;

  const declared = new Set(record.manifest.permissions);
  const requested = (permissions ?? record.manifest.permissions).filter(
    (permission) => declared.has(permission),
  );
  const granted = [...new Set([...record.grantedPermissions, ...requested])];
  if (granted.length === record.grantedPermissions.length) return true;

  const next = {
    ...record,
    grantedPermissions: granted,
    updatedAt: Date.now(),
  };
  records.set(id, next);
  persistRecords();
  auditRecord(
    'grant',
    next,
    (permissions ?? record.manifest.permissions).join(', '),
  );
  emitRecordsChanged();
  return true;
}

export function revokeExtensionPermissions(
  id: string,
  permissions?: ExtensionPermission[],
): boolean {
  const record = records.get(id);
  if (!record || record.source === 'builtin') return false;

  const requested = new Set(
    permissions ?? record.manifest.permissions,
  );
  const granted = record.grantedPermissions.filter(
    (permission) => !requested.has(permission),
  );
  if (granted.length === record.grantedPermissions.length) return true;

  const next: ExtensionRecord = {
    ...record,
    grantedPermissions: granted,
    enabled:
      nextMissingPermissions(record.manifest, granted).length === 0
        ? record.enabled
        : false,
    updatedAt: Date.now(),
  };
  records.set(id, next);
  persistRecords();
  auditRecord(
    'revoke',
    next,
    (permissions ?? record.manifest.permissions).join(', '),
  );
  emitRecordsChanged();
  return true;
}
